<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CycleSeeder extends Seeder
{
    public function run(): void
    {
        $cycles = [
            'Primaire' => ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2'],
            'Secondaire général - 1er cycle' => ['6ème', '5ème', '4ème', '3ème'],
            'Secondaire général - 2nd cycle' => ['2nde', '1ère', 'Terminale'],
        ];

        foreach ($cycles as $libelleCycle => $classes) {
            DB::table('cycles')->updateOrInsert(
                ['libelle' => $libelleCycle],
                ['created_at' => now(), 'updated_at' => now()]
            );

            $cycleId = DB::table('cycles')->where('libelle', $libelleCycle)->value('id');

            foreach ($classes as $libelleClasse) {
                DB::table('classes')->updateOrInsert(
                    ['cycle_id' => $cycleId, 'libelle' => $libelleClasse],
                    ['created_at' => now(), 'updated_at' => now()]
                );
            }
        }
    }
}