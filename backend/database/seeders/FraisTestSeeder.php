<?php

namespace Database\Seeders;

use App\Models\AnneeScolaire;
use App\Models\Cycle;
use App\Models\Frais;
use Illuminate\Database\Seeder;

class FraisTestSeeder extends Seeder
{
    public function run(): void
    {
        $annee = AnneeScolaire::firstOrCreate(
            ['libelle' => '2026-2027'],
            ['date_debut' => '2026-09-01', 'date_fin' => '2027-07-31', 'est_courante' => true]
        );

        $primaire = Cycle::where('libelle', 'Primaire')->first();

        Frais::firstOrCreate(
            [
                'annee_scolaire_id' => $annee->id,
                'cycle_id' => $primaire->id,
                'type' => 'inscription',
                'statut_eleve' => 'nouveau',
            ],
            ['libelle' => 'Inscription Primaire', 'montant' => 15000]
        );

        Frais::firstOrCreate(
            [
                'annee_scolaire_id' => $annee->id,
                'cycle_id' => $primaire->id,
                'type' => 'scolarite',
                'statut_eleve' => 'nouveau',
            ],
            ['libelle' => 'Scolarité Primaire', 'montant' => 50000]
        );
    }
}
