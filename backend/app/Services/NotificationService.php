<?php

namespace App\Services;

use App\Models\Inscription;
use App\Models\NotificationParent;
use App\Models\Paiement;
use App\Models\Rappel;
use App\Models\Remboursement;
use App\Models\Tranche;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

/**
 * Point d'entrée unique pour envoyer une notification à un parent (partie 7).
 *
 * Les autres parties l'appellent ainsi, juste après avoir enregistré leur action :
 *
 *     app(NotificationService::class)->paiementValide($paiement);
 *
 * Chaque notification apparaît dans « Mes notifications » du parent.
 * Canal "sms" : en plus, un SMS est simulé (écrit dans storage/logs/laravel.log).
 *
 * Chemin utilisé pour retrouver le parent :
 *   remboursement → paiement → inscription → enfant → tuteur
 */
class NotificationService
{
    // ------------------------------------------------------------------
    // Méthodes appelées par les autres parties
    // ------------------------------------------------------------------

    /** Partie 2 : après la création ou la réinscription d'un enfant. */
    public function inscriptionConfirmee(Inscription $inscription): NotificationParent
    {
        $enfant = $inscription->enfant;

        return $this->creer($enfant->tuteur_id, 'inscription_confirmee', [
            'titre' => 'Inscription confirmée',
            'message' => sprintf(
                "L'inscription de %s en %s pour l'année %s est confirmée. Matricule : %s.",
                $this->nomEnfant($inscription),
                $inscription->classe->libelle,
                $inscription->anneeScolaire->libelle,
                $enfant->matricule,
            ),
            'inscription_id' => $inscription->id,
            'canal' => 'sms',
        ]);
    }

    /** Partie 4 (et 5) : quand le statut d'un paiement passe à "valide". */
    public function paiementValide(Paiement $paiement): NotificationParent
    {
        $inscription = $paiement->inscription;

        return $this->creer($inscription->enfant->tuteur_id, 'paiement_valide', [
            'titre' => 'Paiement validé',
            'message' => sprintf(
                'Votre paiement de %s pour %s a été validé. Référence : %s.',
                $this->formaterMontant($paiement->montant),
                $this->nomEnfant($inscription),
                $paiement->reference_transaction ?? 'non renseignée',
            ),
            'inscription_id' => $inscription->id,
            'tranche_id' => $paiement->tranche_id,
            'paiement_id' => $paiement->id,
            'canal' => 'sms',
        ]);
    }

    /** Partie 4 (et 5) : quand le statut d'un paiement passe à "echoue". */
    public function paiementEchoue(Paiement $paiement): NotificationParent
    {
        $inscription = $paiement->inscription;

        return $this->creer($inscription->enfant->tuteur_id, 'paiement_echoue', [
            'titre' => 'Paiement échoué',
            'message' => sprintf(
                "Votre paiement de %s pour %s n'a pas abouti. Vous pouvez réessayer depuis votre espace.",
                $this->formaterMontant($paiement->montant),
                $this->nomEnfant($inscription),
            ),
            'inscription_id' => $inscription->id,
            'tranche_id' => $paiement->tranche_id,
            'paiement_id' => $paiement->id,
            'canal' => 'sms',
        ]);
    }

    /**
     * Partie 6 : après que le comptable a validé ou refusé un remboursement.
     * Le type (validé / refusé) est déduit du statut du remboursement.
     */
    public function remboursementTraite(Remboursement $remboursement): NotificationParent
    {
        if (! in_array($remboursement->statut, ['valide', 'refuse'], true)) {
            throw new \InvalidArgumentException(
                "Le remboursement #{$remboursement->id} n'est pas encore traité (statut : {$remboursement->statut})."
            );
        }

        $inscription = $remboursement->paiement->inscription;
        $montant = $this->formaterMontant($remboursement->montant);
        $enfant = $this->nomEnfant($inscription);

        if ($remboursement->statut === 'valide') {
            $type = 'remboursement_valide';
            $titre = 'Remboursement accepté';
            $message = "Votre demande de remboursement de {$montant} pour {$enfant} a été acceptée.";
        } else {
            $type = 'remboursement_refuse';
            $titre = 'Remboursement refusé';
            $message = "Votre demande de remboursement de {$montant} pour {$enfant} a été refusée.";
            if ($remboursement->motif_refus) {
                $message .= ' Motif : ' . $remboursement->motif_refus;
            }
        }

        return $this->creer($inscription->enfant->tuteur_id, $type, [
            'titre' => $titre,
            'message' => $message,
            'inscription_id' => $inscription->id,
            'paiement_id' => $remboursement->paiement_id,
            'remboursement_id' => $remboursement->id,
            'canal' => 'sms',
        ]);
    }

    /**
     * Partie 7 elle-même : appelée par la commande rappels:envoyer.
     * Retourne null si ce rappel a déjà été envoyé pour cette tranche et cette inscription.
     */
    public function rappel(Rappel $rappel, Tranche $tranche, Inscription $inscription, int $resteAPayer): ?NotificationParent
    {
        if ($this->rappelDejaEnvoye($rappel, $tranche, $inscription)) {
            return null;
        }

        $message = $rappel->remplirMessage([
            'enfant' => $this->nomEnfant($inscription),
            'montant' => $this->formaterMontant($resteAPayer),
            // Carbon::parse marche que le modèle Tranche convertisse la date ou non.
            'date_limite' => $tranche->date_limite ? Carbon::parse($tranche->date_limite)->format('d/m/Y') : '',
        ]);

        try {
            return $this->creer($inscription->enfant->tuteur_id, 'rappel', [
                'titre' => $rappel->libelle,
                'message' => $message,
                'inscription_id' => $inscription->id,
                'tranche_id' => $tranche->id,
                'rappel_id' => $rappel->id,
                'canal' => $rappel->canal,
            ]);
        } catch (UniqueConstraintViolationException) {
            // Deux exécutions en même temps : la base a refusé le doublon, on l'ignore.
            return null;
        }
    }

    public function rappelDejaEnvoye(Rappel $rappel, Tranche $tranche, Inscription $inscription): bool
    {
        return NotificationParent::where('rappel_id', $rappel->id)
            ->where('tranche_id', $tranche->id)
            ->where('inscription_id', $inscription->id)
            ->exists();
    }

    // ------------------------------------------------------------------
    // Fonctionnement interne
    // ------------------------------------------------------------------

    /** Enregistre la notification, puis l'« envoie » selon son canal. */
    private function creer(int $tuteurId, string $type, array $donnees): NotificationParent
    {
        $notification = NotificationParent::create([
            'tuteur_id' => $tuteurId,
            'type' => $type,
            ...$donnees,
        ]);

        if ($notification->canal === 'sms') {
            $this->envoyerSms($notification);
        } else {
            // Canal "application" : elle est visible dès qu'elle est en base.
            $notification->update(['statut_envoi' => 'envoye', 'envoye_le' => now()]);
        }

        return $notification;
    }

    /** SMS simulé : on écrit le SMS dans le journal au lieu d'appeler un opérateur. */
    private function envoyerSms(NotificationParent $notification): void
    {
        $telephone = $notification->tuteur->telephone;

        Log::info("[SMS simulé] à {$telephone} : {$notification->message}");

        $notification->update(['statut_envoi' => 'envoye', 'envoye_le' => now()]);
    }

    private function nomEnfant(Inscription $inscription): string
    {
        return $inscription->enfant->prenom . ' ' . $inscription->enfant->nom;
    }

    private function formaterMontant(int $montant): string
    {
        return number_format($montant, 0, ',', ' ') . ' FCFA';
    }
}
