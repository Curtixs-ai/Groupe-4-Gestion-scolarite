<?php

namespace App\Http\Controllers;

use App\Models\AnneeScolaire;
use App\Models\Cycle;
use App\Models\Frais;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FraisController extends Controller
{
    public function index()
    {
        return Frais::with(['cycle', 'tranches'])->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'annee_scolaire_id' => 'required|exists:annees_scolaires,id',
            'cycle_id' => 'required|exists:cycles,id',
            'type' => 'required|in:inscription,scolarite,general',
            'libelle' => 'required|string',
            'statut_eleve' => 'required|in:nouveau,ancien,tous',
            'montant' => 'required|integer|min:0',
        ]);

        return Frais::create($data);
    }

    public function storeTranche(Request $request, Frais $frais)
    {
        $data = $request->validate([
            'numero' => 'required|integer|min:1',
            'montant' => 'required|integer|min:0',
            'date_limite' => 'nullable|date',
        ]);

        return $frais->tranches()->create($data);
    }

    public function enregistrerTarifs(Request $request)
    {
        $data = $request->validate([
            'tarifs' => 'required|array',
            'tarifs.*.cycle' => 'required|string',
            'tarifs.*.inscription' => 'required|integer|min:0',
            'tarifs.*.reinscription' => 'required|integer|min:0',
            'tarifs.*.scolarite' => 'required|integer|min:0',
            'tarifs.*.tranches' => 'required|integer|min:1|max:10',
        ]);

        $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();

        DB::transaction(function () use ($data, $annee) {
            foreach ($data['tarifs'] as $t) {
                $cycle = Cycle::where('libelle', $t['cycle'])->firstOrFail();

                $lignes = [
                    ['inscription', 'nouveau', 'Inscription ' . $t['cycle'], $t['inscription']],
                    ['inscription', 'ancien', 'Réinscription ' . $t['cycle'], $t['reinscription']],
                    ['scolarite', 'tous', 'Scolarité ' . $t['cycle'], $t['scolarite']],
                ];

                foreach ($lignes as [$type, $statut, $libelle, $montant]) {
                    $frais = Frais::updateOrCreate(
                        [
                            'annee_scolaire_id' => $annee->id,
                            'cycle_id' => $cycle->id,
                            'type' => $type,
                            'statut_eleve' => $statut,
                        ],
                        ['libelle' => $libelle, 'montant' => $montant]
                    );

                    if ($type === 'scolarite') {
                        $frais->tranches()->delete();
                        $n = $t['tranches'];
                        $base = intdiv($montant, $n);
                        for ($i = 1; $i <= $n; $i++) {
                            $frais->tranches()->create([
                                'numero' => $i,
                                'montant' => $i === $n ? $montant - $base * ($n - 1) : $base,
                            ]);
                        }
                    }
                }
            }
        });

        return response()->json(['message' => 'Tarifs enregistrés']);
    }

public function articles()
{
    $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();

    return Frais::where('type', 'general')
        ->where('annee_scolaire_id', $annee->id)
        ->select('id', 'libelle', 'montant', 'cycle_id')
        ->orderBy('libelle')
        ->get();
}


public function ajouterArticle(Request $request)
{
    $data = $request->validate([
        'libelle' => 'required|string|max:255',
        'montant' => 'required|integer|min:0',
    ]);

    $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();

    $cycles = Cycle::all();

    $articles = $cycles->map(function ($cycle) use ($data, $annee) {
        return Frais::create([
            'annee_scolaire_id' => $annee->id,
            'cycle_id' => $cycle->id,
            'type' => 'general',
            'libelle' => $data['libelle'],
            'statut_eleve' => 'tous',
            'montant' => $data['montant'],
        ]);
    });

    return response()->json($articles, 201);
}

public function modifierArticle(Request $request, $id)
{
    $data = $request->validate([
        'libelle' => 'required|string|max:255',
        'montant' => 'required|integer|min:0',
    ]);

    $article = Frais::where('type', 'general')->findOrFail($id);

    $article->update($data);

    return response()->json($article);
}

public function supprimerArticle($id)
{
    $article = Frais::where('type', 'general')->findOrFail($id);

    $paiementExiste = DB::table('paiements')
        ->where('frais_id', $article->id)
        ->exists();

    if ($paiementExiste) {
        return response()->json([
            'message' => 'Impossible de supprimer cet article : des paiements y sont déjà associés.'
        ], 422);
    }

    $article->delete();

    return response()->json([
        'message' => 'Article supprimé avec succès.'
    ]);
}
}
