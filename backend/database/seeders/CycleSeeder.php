<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CycleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (['Primaire', 'Secondaire général', 'Secondaire technique'] as $libelle) {
    \Illuminate\Support\Facades\DB::table('cycles')->insertOrIgnore([
        'libelle' => $libelle,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}
    }
}
