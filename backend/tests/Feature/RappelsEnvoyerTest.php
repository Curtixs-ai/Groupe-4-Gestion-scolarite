<?php

namespace Tests\Feature;

use App\Models\AnneeScolaire;
use App\Models\Classe;
use App\Models\Cycle;
use App\Models\Enfant;
use App\Models\Frais;
use App\Models\Inscription;
use App\Models\NotificationParent;
use App\Models\Paiement;
use App\Models\Rappel;
use App\Models\Tranche;
use App\Models\Tuteur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Partie 7 : commande rappels:envoyer.
 *
 * Situation de départ : Awa est en CM1 (cycle Primaire), sa tranche 1 de scolarité
 * (50 000 FCFA) expire le 31/12/2026, et le comptable a une règle « 7 jours avant ».
 * Le rappel doit donc partir le 24/12/2026.
 */
class RappelsEnvoyerTest extends TestCase
{
    use RefreshDatabase;

    private Inscription $inscription;
    private Tranche $tranche;
    private Rappel $rappel;

    protected function setUp(): void
    {
        parent::setUp();

        $annee = AnneeScolaire::create([
            'libelle' => '2026-2027', 'date_debut' => '2026-09-01', 'date_fin' => '2027-07-31', 'est_courante' => true,
        ]);
        $primaire = Cycle::create(['libelle' => 'Primaire']);
        $cm1 = Classe::create(['cycle_id' => $primaire->id, 'libelle' => 'CM1']);

        $tuteur = Tuteur::create(['nom' => 'Houngbo', 'prenom' => 'Marc', 'telephone' => '0197111111']);
        $enfant = Enfant::create([
            'matricule' => 'EDU-0001', 'nom' => 'Houngbo', 'prenom' => 'Awa',
            'date_naissance' => '2016-03-10', 'telephone_parent' => '0197111111', 'tuteur_id' => $tuteur->id,
        ]);
        $this->inscription = Inscription::create([
            'enfant_id' => $enfant->id, 'annee_scolaire_id' => $annee->id, 'classe_id' => $cm1->id, 'statut' => 'nouveau',
        ]);

        $frais = Frais::create([
            'annee_scolaire_id' => $annee->id, 'cycle_id' => $primaire->id, 'type' => 'scolarite',
            'libelle' => 'Scolarité', 'statut_eleve' => 'tous', 'montant' => 150000,
        ]);
        $this->tranche = Tranche::create([
            'frais_id' => $frais->id, 'numero' => 1, 'montant' => 50000, 'date_limite' => '2026-12-31',
        ]);

        $this->rappel = Rappel::create([
            'libelle' => 'Rappel J-7',
            'jours_decalage' => -7,
            'canal' => 'sms',
            'message' => 'Il reste {montant} à payer pour {enfant} avant le {date_limite}.',
        ]);
    }

    private function payer(int $montant, string $statut = 'valide'): void
    {
        Paiement::forceCreate([
            'inscription_id' => $this->inscription->id,
            'frais_id' => $this->tranche->frais_id,
            'tranche_id' => $this->tranche->id,
            'montant' => $montant,
            'statut' => $statut,
        ]);
    }

    public function test_le_rappel_part_le_bon_jour_avec_le_message_rempli(): void
    {
        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24'])
            ->expectsOutputToContain('1 envoyé(s)')
            ->assertSuccessful();

        $notification = NotificationParent::sole();
        $this->assertSame('rappel', $notification->type);
        $this->assertSame('Rappel J-7', $notification->titre);
        $this->assertSame('Il reste 50 000 FCFA à payer pour Awa Houngbo avant le 31/12/2026.', $notification->message);
        $this->assertSame($this->inscription->id, $notification->inscription_id);
        $this->assertSame($this->tranche->id, $notification->tranche_id);
        $this->assertSame('envoye', $notification->statut_envoi);
    }

    public function test_rien_ne_part_un_autre_jour(): void
    {
        $this->artisan('rappels:envoyer', ['--date' => '2026-12-23'])->assertSuccessful();
        $this->artisan('rappels:envoyer', ['--date' => '2026-12-25'])->assertSuccessful();

        $this->assertSame(0, NotificationParent::count());
    }

    public function test_relancer_la_commande_ne_cree_pas_de_doublon(): void
    {
        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24']);
        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24'])
            ->expectsOutputToContain('0 envoyé(s), 1 déjà envoyé(s)');

        $this->assertSame(1, NotificationParent::count());
    }

    public function test_pas_de_rappel_si_la_tranche_est_soldee(): void
    {
        $this->payer(50000);

        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24']);

        $this->assertSame(0, NotificationParent::count());
    }

    public function test_le_montant_du_rappel_est_le_reste_a_payer(): void
    {
        $this->payer(20000);
        $this->payer(10000, 'echoue'); // un paiement échoué ne compte pas

        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24']);

        $this->assertStringContainsString('30 000 FCFA', NotificationParent::sole()->message);
    }

    public function test_une_regle_desactivee_n_envoie_rien(): void
    {
        $this->rappel->update(['actif' => false]);

        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24']);

        $this->assertSame(0, NotificationParent::count());
    }

    public function test_un_eleve_d_un_autre_cycle_ou_statut_n_est_pas_concerne(): void
    {
        // Le frais ne concerne que les anciens élèves : Awa est nouvelle.
        $this->tranche->frais->update(['statut_eleve' => 'ancien']);

        $this->artisan('rappels:envoyer', ['--date' => '2026-12-24']);

        $this->assertSame(0, NotificationParent::count());
    }

    public function test_un_rappel_apres_la_date_limite_fonctionne_aussi(): void
    {
        $this->rappel->update(['jours_decalage' => 3, 'libelle' => 'Retard de paiement']);

        $this->artisan('rappels:envoyer', ['--date' => '2027-01-03']);

        $this->assertSame('Retard de paiement', NotificationParent::sole()->titre);
    }

    public function test_la_commande_est_planifiee_chaque_matin(): void
    {
        $this->artisan('schedule:list')
            ->expectsOutputToContain('rappels:envoyer')
            ->assertSuccessful();
    }
}
