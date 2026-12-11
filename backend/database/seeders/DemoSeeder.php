<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Tarifs de démonstration pour l'année scolaire courante :
 * inscription / réinscription / scolarité (3 tranches avec échéances) / frais généraux,
 * pour chacun des 3 cycles. Peut être relancé sans créer de doublons.
 *
 *   php artisan db:seed --class=DemoSeeder
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $anneeId = DB::table('annees_scolaires')->where('est_courante', true)->value('id');
        if (!$anneeId) {
            $this->command?->warn('Aucune année scolaire courante : DemoSeeder ignoré.');
            return;
        }

        // cycle_id => [inscription (nouveau), réinscription (ancien), scolarité totale]
        $tarifs = [
            1 => ['inscription' => 5000,  'reinscription' => 5000,  'scolarite' => 250000], // Primaire
            2 => ['inscription' => 15000, 'reinscription' => 10000, 'scolarite' => 350000], // Secondaire 1er cycle
            3 => ['inscription' => 20000, 'reinscription' => 15000, 'scolarite' => 355000], // Secondaire 2nd cycle
        ];

        // Échéances des 3 tranches (la 1re est déjà passée, pour alimenter le dashboard du comptable)
        $echeances = ['2026-11-30', '2027-02-28', '2027-04-30'];

        // Frais généraux (articles), identiques pour les 3 cycles
        $articles = [
            'Tenue scolaire' => 15000,
            'Fournitures'    => 10000,
        ];

        $cyclesExistants = DB::table('cycles')->pluck('id')->all();

        foreach ($tarifs as $cycleId => $t) {
            if (!in_array($cycleId, $cyclesExistants)) {
                continue;
            }

            $this->frais('inscription', 'nouveau', $cycleId, $anneeId, "Frais d'inscription", $t['inscription']);
            $this->frais('inscription', 'ancien', $cycleId, $anneeId, 'Frais de réinscription', $t['reinscription']);

            $scolariteId = $this->frais('scolarite', 'tous', $cycleId, $anneeId, 'Scolarité', $t['scolarite']);

            $base = intdiv($t['scolarite'], 3);
            for ($n = 1; $n <= 3; $n++) {
                $part = $n === 3 ? $t['scolarite'] - $base * 2 : $base;
                $this->tranche($scolariteId, $n, $part, $echeances[$n - 1]);
            }

            foreach ($articles as $libelle => $montant) {
                $this->frais('general', 'tous', $cycleId, $anneeId, $libelle, $montant);
            }
        }
    }

    /** Crée ou met à jour une ligne de frais et renvoie son id. */
    private function frais(string $type, string $statut, int $cycleId, int $anneeId, string $libelle, int $montant): int
    {
        $cle = [
            'type' => $type,
            'statut_eleve' => $statut,
            'cycle_id' => $cycleId,
            'annee_scolaire_id' => $anneeId,
        ];
        // un article général est identifié par son libellé
        if ($type === 'general') {
            $cle['libelle'] = $libelle;
        }

        $valeurs = ['libelle' => $libelle, 'montant' => $montant];
        $existant = DB::table('frais')->where($cle)->first();

        if ($existant) {
            DB::table('frais')->where('id', $existant->id)->update($valeurs);
            return $existant->id;
        }

        if (Schema::hasColumn('frais', 'created_at')) {
            $valeurs['created_at'] = now();
            $valeurs['updated_at'] = now();
        }
        return DB::table('frais')->insertGetId($cle + $valeurs);
    }

    private function tranche(int $fraisId, int $numero, int $montant, string $dateLimite): void
    {
        $valeurs = ['montant' => $montant, 'date_limite' => $dateLimite];
        $existe = DB::table('tranches')->where(['frais_id' => $fraisId, 'numero' => $numero])->exists();

        if ($existe) {
            DB::table('tranches')->where(['frais_id' => $fraisId, 'numero' => $numero])->update($valeurs);
            return;
        }

        if (Schema::hasColumn('tranches', 'created_at')) {
            $valeurs['created_at'] = now();
            $valeurs['updated_at'] = now();
        }
        DB::table('tranches')->insert(['frais_id' => $fraisId, 'numero' => $numero] + $valeurs);
    }
}