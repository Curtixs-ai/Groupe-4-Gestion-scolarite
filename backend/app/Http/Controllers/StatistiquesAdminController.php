<?php

namespace App\Http\Controllers;

use App\Models\AnneeScolaire;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class StatistiquesAdminController extends Controller
{
    public function index()
    {
        $annee = AnneeScolaire::where('est_courante', true)->first();

        $cycles = DB::table('cycles')->get()->keyBy('id');
        $classes = DB::table('classes')->get()->keyBy('id');
        $frais = DB::table('frais')->get()->keyBy('id');
        $inscriptions = DB::table('inscriptions')->get()->keyBy('id');

        $nomCycle = fn ($c) => $c->nom ?? $c->libelle ?? ('Cycle ' . $c->id);
        $nomClasse = fn ($c) => $c->nom ?? $c->libelle ?? ('Classe ' . $c->id);

        // Effectif par classe (année courante)
        $effectifs = [];
        foreach ($inscriptions as $i) {
            if ($annee && $i->annee_scolaire_id != $annee->id) continue;
            $effectifs[$i->classe_id] = ($effectifs[$i->classe_id] ?? 0) + 1;
        }

        $listeCycles = [];
        $listeClasses = [];
        foreach ($cycles as $cy) {
            $noms = [];
            foreach ($classes as $c) {
                if ($c->cycle_id != $cy->id) continue;
                $noms[] = $nomClasse($c);
                $listeClasses[] = [
                    'nom' => $nomClasse($c),
                    'effectif' => $effectifs[$c->id] ?? 0,
                ];
            }
            $listeCycles[] = ['nom' => $nomCycle($cy), 'classes' => $noms];
        }

        $paiements = [];
        foreach (DB::table('paiements')->get() as $p) {
            $insc = $inscriptions[$p->inscription_id] ?? null;
            if (!$insc) continue;
            $classe = $classes[$insc->classe_id] ?? null;
            if (!$classe) continue;
            $cycle = $cycles[$classe->cycle_id] ?? null;

            $type = 'scolarite';
            if ($p->frais_id && isset($frais[$p->frais_id])) {
                $type = $frais[$p->frais_id]->type;
            }

            $date = Carbon::parse($p->date_paiement ?? $p->created_at);
            $paiements[] = [
                'mois' => ($date->year - 2025) * 12 + $date->month,
                'classe' => $nomClasse($classe),
                'cycle' => $cycle ? $nomCycle($cycle) : '',
                'type' => $type,
                'montant' => (int) $p->montant,
                'statut' => $p->statut,
            ];
        }

        return response()->json([
            'cycles' => $listeCycles,
            'classes' => $listeClasses,
            'paiements' => $paiements,
        ]);
    }
}