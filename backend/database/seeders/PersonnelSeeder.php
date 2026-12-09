<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class PersonnelSeeder extends Seeder
{
    // Comptes de démonstration (mêmes identifiants que l'ancienne version simulée)
    public function run(): void
    {
        $comptes = [
            ['email' => 'comptable@edugestion.bj', 'name' => 'Comptable',      'password' => 'comptable123', 'role' => 'comptable'],
            ['email' => 'admin@edugestion.bj',     'name' => 'Administrateur', 'password' => 'admin123',     'role' => 'administrateur'],
        ];

        foreach ($comptes as $c) {
            $user = User::firstOrNew(['email' => $c['email']]);
            // forceFill : "role" n'est pas dans la liste fillable du modèle ; le mot de passe est haché par le modèle
            $user->forceFill([
                'name'     => $c['name'],
                'password' => $c['password'],
                'role'     => $c['role'],
            ])->save();
        }
    }
}