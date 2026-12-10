<?php

namespace App\Services;

use App\Models\Frais;
use App\Models\Inscription;
use App\Models\Paiement;
use App\Models\Rappel;
use App\Models\Tranche;
use Illuminate\Support\Carbon;

/**
 * Partie 7 : envoi automatique des rappels de paiement.
 *
 * Une règle de rappel dit « combien de jours avant ou après la date limite » on prévient
 * le parent (jours_decalage : -7 = 7 jours avant, 0 = le jour même, 3 = 3 jours après).
 *
 * Pour un jour donné, on cherche donc les tranches dont la date limite tombe à
 * « jour - jours_decalage », puis les élèves qui doivent encore de l'argent sur ces tranches.
 */
class RappelService
{
    public function __construct(private NotificationService $notifications)
    {
    }

    /**
     * Envoie tous les rappels prévus pour ce jour.
     * Retourne ['envoyes' => n, 'deja_envoyes' => n].
     */
    public function envoyerPour(Carbon $jour): array
    {
        $bilan = ['envoyes' => 0, 'deja_envoyes' => 0];

        foreach (Rappel::actifs()->get() as $rappel) {
            // Ex. : aujourd'hui 24/12 et décalage -7 -> tranches qui expirent le 31/12.
            $dateLimite = $jour->copy()->subDays($rappel->jours_decalage)->toDateString();

            $tranches = Tranche::with('frais')->whereDate('date_limite', $dateLimite)->get();

            foreach ($tranches as $tranche) {
                foreach ($this->inscriptionsConcernees($tranche->frais) as $inscription) {
                    $reste = $this->resteAPayer($tranche, $inscription);
                    if ($reste <= 0) {
                        continue; // tranche déjà soldée : pas de rappel
                    }

                    $notification = $this->notifications->rappel($rappel, $tranche, $inscription, $reste);
                    $notification ? $bilan['envoyes']++ : $bilan['deja_envoyes']++;
                }
            }
        }

        return $bilan;
    }

    /**
     * Les inscriptions qui doivent payer ce frais : même année, même cycle, et le bon
     * statut d'élève (nouveau / ancien / tous). Même règle que SoldeService (partie 3).
     * Seuls les frais obligatoires (inscription, scolarité) donnent lieu à un rappel.
     */
    private function inscriptionsConcernees(Frais $frais)
    {
        if (! in_array($frais->type, ['inscription', 'scolarite'], true)) {
            return collect();
        }

        return Inscription::with(['enfant', 'classe'])
            ->where('annee_scolaire_id', $frais->annee_scolaire_id)
            ->whereHas('classe', fn ($q) => $q->where('cycle_id', $frais->cycle_id))
            ->when($frais->statut_eleve !== 'tous', fn ($q) => $q->where('statut', $frais->statut_eleve))
            ->get();
    }

    /** Montant de la tranche moins les paiements validés sur cette tranche. */
    private function resteAPayer(Tranche $tranche, Inscription $inscription): int
    {
        $paye = (int) Paiement::where('inscription_id', $inscription->id)
            ->where('tranche_id', $tranche->id)
            ->where('statut', 'valide')
            ->sum('montant');

        return max(0, $tranche->montant - $paye);
    }
}
