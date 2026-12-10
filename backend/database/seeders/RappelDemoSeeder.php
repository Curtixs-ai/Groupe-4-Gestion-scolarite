<?php

namespace Database\Seeders;

use App\Models\AnneeScolaire;
use App\Models\Cycle;
use App\Models\Frais;
use App\Models\Tranche;
use Illuminate\Database\Seeder;

/**
 * Partie 7 : prépare la démonstration des rappels, à lancer le jour de la démo.
 *
 *   php artisan db:seed --class=RappelDemoSeeder
 *
 * - crée les trois règles de RappelSeeder ;
 * - crée une scolarité du Primaire dont la tranche 1 expire dans 7 jours.
 *
 * Tout enfant inscrit dans une classe du Primaire (CP à CM2) qui n'a pas payé cette
 * tranche recevra donc le « Rappel une semaine avant » dès qu'on lance les rappels du jour.
 * Relancer ce seeder un autre jour décale la date limite : la démo marche toujours.
 */
class RappelDemoSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(RappelSeeder::class);

        $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();
        $primaire = Cycle::where('libelle', 'Primaire')->firstOrFail();

        $frais = Frais::firstOrCreate(
            [
                'annee_scolaire_id' => $annee->id,
                'cycle_id' => $primaire->id,
                'type' => 'scolarite',
                'statut_eleve' => 'tous',
                'libelle' => 'Scolarité Primaire (démo rappels)',
            ],
            ['montant' => 150000]
        );

        Tranche::updateOrCreate(
            ['frais_id' => $frais->id, 'numero' => 1],
            ['montant' => 50000, 'date_limite' => now()->addDays(7)->toDateString()]
        );

        $this->command?->info('Tranche de démo : 50 000 FCFA, date limite le ' . now()->addDays(7)->format('d/m/Y') . '.');
    }
}
