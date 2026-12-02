<?php

namespace Database\Seeders;

use App\Models\AnneeScolaire;
use Illuminate\Database\Seeder;

class AnneeScolaireSeeder extends Seeder
{
    public function run(): void
    {
        AnneeScolaire::updateOrCreate(
            ['libelle' => '2026-2027'],
            [
                'date_debut' => '2026-10-01',
                'date_fin' => '2027-07-31',
                'est_courante' => true,
            ]
        );
    }
}