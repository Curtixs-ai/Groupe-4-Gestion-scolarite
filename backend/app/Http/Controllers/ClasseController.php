<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class ClasseController extends Controller
{
    // GET /api/classes/effectifs : classes groupées par cycle,
    // avec le nombre d'élèves inscrits pour l'année courante
    public function effectifs()
    {
        $annee = DB::table('annees_scolaires')->where('est_courante', true)->first();

        $inscrits = $annee
            ? DB::table('inscriptions')
                ->where('annee_scolaire_id', $annee->id)
                ->select('classe_id', DB::raw('COUNT(*) as total'))
                ->groupBy('classe_id')
                ->pluck('total', 'classe_id')
            : collect();

        $classes = DB::table('classes')->orderBy('id')->get()->groupBy('cycle_id');

        return DB::table('cycles')->orderBy('id')->get()->map(fn ($cycle) => [
            'cycle' => $cycle->libelle,
            'classes' => ($classes[$cycle->id] ?? collect())->map(fn ($c) => [
                'id' => $c->id,
                'nom' => $c->libelle,
                'effectif' => (int) ($inscrits[$c->id] ?? 0),
            ])->values(),
        ])->values();
    }
}