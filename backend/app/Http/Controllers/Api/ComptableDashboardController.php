<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Statistiques et tableau de bord du comptable.
 * Les noms de tables/colonnes viennent de config/comptable_dashboard.php.
 */
class ComptableDashboardController extends Controller
{
    private array $c;

    public function __construct()
    {
        $this->c = config('comptable_dashboard');
    }

    public function index(Request $request): JsonResponse
    {
        $role = $request->user()?->{$this->c['role_column']};
        abort_unless(in_array($role, $this->c['roles'], true), 403, 'Accès réservé au comptable.');

        $f = $request->validate([
            'annee_id' => 'nullable|integer',
            'classe_id' => 'nullable|integer',
            'debut' => 'nullable|date',
            'fin' => 'nullable|date|after_or_equal:debut',
            'granularite' => 'nullable|in:day,week,month,year',
        ]);

        $a = $this->c['annees'];
        $anneeId = $f['annee_id'] ?? DB::table($a['table'])->where($a['courante'], true)->value('id');
        abort_if(! $anneeId, 422, 'Aucune année scolaire courante.');

        $classeId = $f['classe_id'] ?? null;
        $gran = $f['granularite'] ?? 'month';
        $debut = isset($f['debut']) ? Carbon::parse($f['debut'])->startOfDay() : null;
        $fin = isset($f['fin']) ? Carbon::parse($f['fin'])->endOfDay() : Carbon::now()->endOfDay();

        $p = $this->c['paiements'];
        $cl = $this->c['classes'];
        $t = $this->c['tranches'];
        $fr = $this->c['frais'];
        $i = $this->c['inscriptions'];

        // 1) Encaissé par période
        $parPeriode = $this->paiementsValides($anneeId, $classeId, $debut, $fin)
            ->selectRaw($this->periodeSql("p.{$p['date']}", $gran)." as periode, SUM(p.{$p['montant']}) as total")
            ->groupBy('periode')->orderBy('periode')->get();

        // 2) Encaissé par classe
        $parClasse = $this->paiementsValides($anneeId, $classeId, $debut, $fin)
            ->join("{$cl['table']} as c", 'c.id', '=', "i.{$i['classe_id']}")
            ->selectRaw("c.id as classe_id, c.{$cl['nom']} as classe, SUM(p.{$p['montant']}) as total")
            ->groupBy('c.id', "c.{$cl['nom']}")->orderByDesc('total')->get();

        // 3) Encaissé par type de frais
        $libelle = "COALESCE(f.{$fr['libelle']}, 'Non affecté')";
        $parType = $this->paiementsValides($anneeId, $classeId, $debut, $fin)
            ->leftJoin("{$t['table']} as t", 't.id', '=', "p.{$p['tranche_id']}")
            ->leftJoin("{$fr['table']} as f", 'f.id', '=', "t.{$t['frais_id']}")
            ->selectRaw("$libelle as type_frais, SUM(p.{$p['montant']}) as total")
            ->groupByRaw($libelle)->orderByDesc('total')->get();

        $totalEncaisse = (float) $parPeriode->sum('total');

        // 4) Total remboursé (sur la période)
        $totalRembourse = (float) $this->remboursementsValides($anneeId, $classeId, $debut, $fin)
            ->sum("r.{$this->c['remboursements']['montant']}");

        // 5) Recouvrement + élèves à jour / en retard (situation à la date « fin »)
        $sit = $this->situation($anneeId, $classeId, $fin);

        return response()->json([
            'filtres' => [
                'annee_id' => (int) $anneeId,
                'classe_id' => $classeId,
                'debut' => $debut?->toDateString(),
                'fin' => $fin->toDateString(),
                'granularite' => $gran,
            ],
            'synthese' => [
                'total_encaisse' => $totalEncaisse,
                'total_rembourse' => $totalRembourse,
                'encaisse_net' => $totalEncaisse - $totalRembourse,
                'montant_du_echu' => $sit['du_echu'],
                'taux_recouvrement_pct' => $sit['taux'],
                'eleves_a_jour' => $sit['a_jour'],
                'eleves_en_retard' => count($sit['en_retard']),
            ],
            'encaisse_par_periode' => $this->castTotals($parPeriode),
            'encaisse_par_classe' => $this->castTotals($parClasse),
            'encaisse_par_type_frais' => $this->castTotals($parType),
            'eleves_en_retard' => $sit['en_retard'],
            'classes' => DB::table($cl['table'])->orderBy($cl['nom'])->get(['id', "{$cl['nom']} as nom"]),
        ]);
    }

    /** Paiements validés de l'année (alias p, inscriptions = i), filtrés par dates/classe. */
    private function paiementsValides(int|string $anneeId, ?int $classeId, ?Carbon $debut, Carbon $fin): Builder
    {
        $p = $this->c['paiements'];
        $i = $this->c['inscriptions'];

        return DB::table("{$p['table']} as p")
            ->join("{$i['table']} as i", 'i.id', '=', "p.{$p['inscription_id']}")
            ->whereIn("p.{$p['statut']}", $p['statuts_valides'])
            ->where("i.{$i['annee_id']}", $anneeId)
            ->when($classeId, fn ($q) => $q->where("i.{$i['classe_id']}", $classeId))
            ->when($debut, fn ($q) => $q->where("p.{$p['date']}", '>=', $debut->toDateTimeString()))
            ->where("p.{$p['date']}", '<=', $fin->toDateTimeString());
    }

    /** Remboursements validés (alias r, paiements = p, inscriptions = i). */
    private function remboursementsValides(int|string $anneeId, ?int $classeId, ?Carbon $debut, Carbon $fin): Builder
    {
        $r = $this->c['remboursements'];
        $p = $this->c['paiements'];
        $i = $this->c['inscriptions'];

        return DB::table("{$r['table']} as r")
            ->join("{$p['table']} as p", 'p.id', '=', "r.{$r['paiement_id']}")
            ->join("{$i['table']} as i", 'i.id', '=', "p.{$p['inscription_id']}")
            ->whereIn("r.{$r['statut']}", $r['statuts_valides'])
            ->where("i.{$i['annee_id']}", $anneeId)
            ->when($classeId, fn ($q) => $q->where("i.{$i['classe_id']}", $classeId))
            ->when($debut, fn ($q) => $q->where("r.{$r['date']}", '>=', $debut->toDateTimeString()))
            ->where("r.{$r['date']}", '<=', $fin->toDateTimeString());
    }

    /**
     * Pour chaque inscription : dû échu (tranches arrivées à échéance)
     * contre net payé (paiements validés - remboursements validés).
     */
    private function situation(int|string $anneeId, ?int $classeId, Carbon $fin): array
    {
        $p = $this->c['paiements'];
        $r = $this->c['remboursements'];
        $i = $this->c['inscriptions'];
        $e = $this->c['enfants'];
        $cl = $this->c['classes'];
        $t = $this->c['tranches'];
        $fr = $this->c['frais'];

        $inscriptions = DB::table("{$i['table']} as i")
            ->join("{$e['table']} as e", 'e.id', '=', "i.{$i['enfant_id']}")
            ->join("{$cl['table']} as c", 'c.id', '=', "i.{$i['classe_id']}")
            ->where("i.{$i['annee_id']}", $anneeId)
            ->when($classeId, fn ($q) => $q->where("i.{$i['classe_id']}", $classeId))
            ->get([
                'i.id as id',
                "e.{$e['nom']} as nom",
                "e.{$e['prenom']} as prenom",
                "c.{$cl['nom']} as classe",
                "c.{$cl['cle']} as cle",
            ]);

        // Dû échu par clé de frais (cycle ou classe)
        $duParCle = [];
        $tranches = DB::table("{$t['table']} as t")
            ->join("{$fr['table']} as f", 'f.id', '=', "t.{$t['frais_id']}")
            ->where("f.{$fr['annee_id']}", $anneeId)
            ->get(["f.{$fr['cle']} as cle", "t.{$t['montant']} as montant", "t.{$t['echeance']} as echeance"]);
        foreach ($tranches as $tr) {
            if (Carbon::parse($tr->echeance)->lte($fin)) {
                $duParCle[$tr->cle] = ($duParCle[$tr->cle] ?? 0) + (float) $tr->montant;
            }
        }

        $paye = $this->paiementsValides($anneeId, $classeId, null, $fin)
            ->selectRaw("p.{$p['inscription_id']} as ins, SUM(p.{$p['montant']}) as total")
            ->groupBy("p.{$p['inscription_id']}")->pluck('total', 'ins');

        $rembourse = $this->remboursementsValides($anneeId, $classeId, null, $fin)
            ->selectRaw("p.{$p['inscription_id']} as ins, SUM(r.{$r['montant']}) as total")
            ->groupBy("p.{$p['inscription_id']}")->pluck('total', 'ins');

        $seuil = (float) $this->c['seuil_retard'];
        $duTotal = 0.0;
        $percu = 0.0;
        $aJour = 0;
        $retard = [];

        foreach ($inscriptions as $ins) {
            $du = (float) ($duParCle[$ins->cle] ?? 0);
            $net = (float) ($paye[$ins->id] ?? 0) - (float) ($rembourse[$ins->id] ?? 0);
            $reste = $du - $net;

            $duTotal += $du;
            $percu += min(max($net, 0), $du); // un trop-perçu ne masque pas les impayés des autres

            if ($reste > $seuil) {
                $retard[] = [
                    'inscription_id' => $ins->id,
                    'nom' => $ins->nom,
                    'prenom' => $ins->prenom,
                    'classe' => $ins->classe,
                    'du_echu' => $du,
                    'net_paye' => $net,
                    'reste_a_payer' => $reste,
                ];
            } else {
                $aJour++;
            }
        }

        usort($retard, fn ($x, $y) => $y['reste_a_payer'] <=> $x['reste_a_payer']);

        return [
            'du_echu' => $duTotal,
            'taux' => $duTotal > 0 ? round(100 * $percu / $duTotal, 2) : null,
            'a_jour' => $aJour,
            'en_retard' => $retard,
        ];
    }

    /** Expression SQL de regroupement par période (SQLite ou MySQL). */
    private function periodeSql(string $col, string $gran): string
    {
        if (DB::connection()->getDriverName() === 'sqlite') {
            $fmt = ['day' => '%Y-%m-%d', 'week' => '%Y-W%W', 'month' => '%Y-%m', 'year' => '%Y'];

            return "strftime('{$fmt[$gran]}', $col)";
        }
        $fmt = ['day' => '%Y-%m-%d', 'week' => '%x-W%v', 'month' => '%Y-%m', 'year' => '%Y'];

        return "DATE_FORMAT($col, '{$fmt[$gran]}')";
    }

    private function castTotals($rows): array
    {
        return $rows->map(function ($row) {
            $row = (array) $row;
            $row['total'] = (float) $row['total'];

            return $row;
        })->all();
    }
}
