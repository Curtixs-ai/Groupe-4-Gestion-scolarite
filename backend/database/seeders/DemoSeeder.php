<?php

namespace Database\Seeders;

use App\Models\Payment;
use App\Models\Student;
use App\Models\Tranche;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        // Un parent et un comptable
        $parent = User::forceCreate([
            'name' => 'Parent Test',
            'email' => 'parent@test.com',
            'password' => Hash::make('password'),
            'role' => 'parent',
            'telephone' => '0197000000',
        ]);

        User::forceCreate([
            'name' => 'Comptable Test',
            'email' => 'comptable@test.com',
            'password' => Hash::make('password'),
            'role' => 'comptable',
            'telephone' => '0196000000',
        ]);

        // Deux enfants pour ce parent
        $enfant1 = Student::create([
            'parent_id' => $parent->id,
            'nom' => 'Dossou',
            'prenom' => 'Awa',
            'classe' => '6e',
        ]);

        $enfant2 = Student::create([
            'parent_id' => $parent->id,
            'nom' => 'Dossou',
            'prenom' => 'Koffi',
            'classe' => '3e',
        ]);

        // Trois tranches par enfant
        foreach ([$enfant1, $enfant2] as $enfant) {
            foreach (['Tranche 1', 'Tranche 2', 'Tranche 3'] as $i => $libelle) {
                Tranche::create([
                    'student_id' => $enfant->id,
                    'libelle' => $libelle,
                    'montant' => 50000,
                    'date_limite' => now()->addMonths($i + 1),
                ]);
            }
        }

        // Un paiement validé pour la 1re tranche d'Awa
        Payment::create([
            'tranche_id' => $enfant1->tranches()->first()->id,
            'parent_id' => $parent->id,
            'montant' => 50000,
            'operateur' => 'MTN',
            'telephone' => '0197000000',
            'reference' => 'MOMO-TEST-0001',
            'statut' => 'valide',
            'paye_le' => now(),
        ]);
    }
}