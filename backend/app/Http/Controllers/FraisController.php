<?php

namespace App\Http\Controllers;

use App\Models\AnneeScolaire;
use App\Models\Cycle;
use App\Models\Frais;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FraisController extends Controller
{
    public function index()
    {
        // Seuls les frais de l'année scolaire courante (les anciennes années ne doivent pas se mélanger)
        $annee = AnneeScolaire::where('est_courante', true)->first();

        return Frais::with(['cycle', 'tranches'])
            ->when($annee, fn ($q) => $q->where('annee_scolaire_id', $annee->id))
            ->get();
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
                        $n = $t['tranches'];
                        $base = intdiv($montant, $n);

                        // Dates d'échéance proposées : étalées sur l'année scolaire courante
                        // (tranche 1 à la rentrée). Une date déjà fixée n'est jamais écrasée.
                        $debut = Carbon::parse($annee->date_debut);
                        $jours = (int) abs($debut->diffInDays(Carbon::parse($annee->date_fin)));

                        // Met à jour les tranches existantes, crée celles qui manquent.
                        // On ne supprime plus les tranches : des paiements peuvent y être liés
                        // (et les dates limites déjà fixées sont conservées).
                        for ($i = 1; $i <= $n; $i++) {
                            $part = $i === $n ? $montant - $base * ($n - 1) : $base;

                            $tranche = $frais->tranches()->firstOrNew(['numero' => $i]);
                            $tranche->montant = $part;
                            if (!$tranche->date_limite) {
                                $tranche->date_limite = $debut->copy()
                                    ->addDays(intdiv($jours * ($i - 1), $n))
                                    ->toDateString();
                            }
                            $tranche->save();
                        }

                        // Tranches en trop : supprimées seulement si aucun paiement n'y est lié
                        foreach ($frais->tranches()->where('numero', '>', $n)->get() as $tr) {
                            if (!DB::table('paiements')->where('tranche_id', $tr->id)->exists()) {
                                $tr->delete();
                            }
                        }
                    }
                }
            }
        });

        return response()->json(['message' => 'Tarifs enregistrés']);
    }

    // GET /api/frais/articles
    public function articles()
    {
        $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();

        return Frais::with('cycle')
            ->where('type', 'general')
            ->where('annee_scolaire_id', $annee->id)
            ->orderBy('libelle')
            ->get();
    }

    // POST /api/frais/articles  (sans cycle_id = l'article est créé pour tous les cycles)
    public function storeArticle(Request $request)
    {
        $data = $request->validate([
            'libelle'  => 'required|string|max:120',
            'montant'  => 'required|integer|min:0',
            'cycle_id' => 'nullable|exists:cycles,id',
        ]);

        $annee = AnneeScolaire::where('est_courante', true)->firstOrFail();
        $cycles = !empty($data['cycle_id'])
            ? Cycle::where('id', $data['cycle_id'])->get()
            : Cycle::all();

        $crees = [];
        foreach ($cycles as $cycle) {
            $crees[] = Frais::updateOrCreate(
                [
                    'annee_scolaire_id' => $annee->id,
                    'cycle_id'          => $cycle->id,
                    'type'              => 'general',
                    'libelle'           => $data['libelle'],
                ],
                ['statut_eleve' => 'tous', 'montant' => $data['montant']]
            );
        }

        return response()->json($crees, 201);
    }

    // PUT /api/frais/articles/{frais}
    public function updateArticle(Request $request, Frais $frais)
    {
        abort_unless($frais->type === 'general', 404);

        $data = $request->validate([
            'libelle' => 'required|string|max:120',
            'montant' => 'required|integer|min:0',
        ]);
        $frais->update($data);

        return $frais;
    }

    // DELETE /api/frais/articles/{frais}
    public function destroyArticle(Frais $frais)
    {
        abort_unless($frais->type === 'general', 404);

        if (DB::table('paiements')->where('frais_id', $frais->id)->exists()) {
            return response()->json(['message' => 'Cet article a déjà des paiements : suppression impossible.'], 422);
        }
        $frais->delete();

        return response()->json(['message' => 'Article supprimé']);
    }

    // GET /api/frais/articles/suivi
    public function suiviArticles()
    {
        $annee = AnneeScolaire::where('est_courante', true)->first();
        if (!$annee) return response()->json([]);

        $lignes = Frais::where('type', 'general')
            ->where('annee_scolaire_id', $annee->id)->get();
        $classes = \DB::table('classes')->get()->keyBy('id');
        $enfants = \DB::table('enfants')->get()->keyBy('id');
        $inscriptions = \DB::table('inscriptions')
            ->where('annee_scolaire_id', $annee->id)->get();

        $payes = [];
        $rows = \DB::table('paiements')
            ->where('statut', 'valide')->whereNotNull('frais_id')
            ->select('inscription_id', 'frais_id', \DB::raw('SUM(montant) as total'))
            ->groupBy('inscription_id', 'frais_id')->get();
        foreach ($rows as $r) {
            $payes[$r->inscription_id . '-' . $r->frais_id] = (int) $r->total;
        }

        $resultat = [];
        foreach ($lignes as $l) {
            if (!isset($resultat[$l->libelle])) {
                $resultat[$l->libelle] = [
                    'libelle' => $l->libelle, 'prix' => $l->montant,
                    'nb_payes' => 0, 'nb_impayes' => 0, 'encaisse' => 0, 'eleves' => [],
                ];
            }
            foreach ($inscriptions as $i) {
                $classe = $classes[$i->classe_id] ?? null;
                if (!$classe || $classe->cycle_id != $l->cycle_id) continue;
                $enfant = $enfants[$i->enfant_id] ?? null;
                $paye = $payes[$i->id . '-' . $l->id] ?? 0;
                $ok = $paye >= $l->montant;
                $resultat[$l->libelle]['eleves'][] = [
                    'inscription_id' => $i->id, 'frais_id' => $l->id,
                    'nom' => $enfant ? trim(($enfant->prenom ?? '') . ' ' . ($enfant->nom ?? '')) : '',
                    'classe' => $classe->nom ?? $classe->libelle ?? '',
                    'paye' => $paye, 'reste' => max(0, $l->montant - $paye),
                    'statut' => $ok ? 'paye' : 'impaye',
                ];
                $resultat[$l->libelle][$ok ? 'nb_payes' : 'nb_impayes']++;
                $resultat[$l->libelle]['encaisse'] += $paye;
            }
        }
        return response()->json(array_values($resultat));
    }
}