<?php

namespace App\Services;

use App\Models\Frais;
use App\Models\Inscription;

class SoldeService
{
    public function calculer(Inscription $inscription): array
    {
        $inscription->loadMissing('classe');

        $frais = Frais::where('annee_scolaire_id', $inscription->annee_scolaire_id)
            ->where('cycle_id', $inscription->classe->cycle_id)
            ->whereIn('type', ['inscription', 'scolarite'])
            ->whereIn('statut_eleve', [$inscription->statut, 'tous'])
            ->get();

        $totalDu = $frais->sum('montant');

        $totalPaye = $inscription->paiements()
            ->where('statut', 'valide')
            ->whereIn('frais_id', $frais->pluck('id'))
            ->sum('montant');

        return [
            'total_du' => $totalDu,
            'total_paye' => $totalPaye,
            'reste_a_payer' => max($totalDu - $totalPaye, 0),
        ];
    }
}
