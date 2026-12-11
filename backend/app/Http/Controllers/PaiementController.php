<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Paiement;
use App\Services\NotificationService;

class PaiementController extends Controller
{
    /**
     * Requête de base : paiements + inscription + enfant + frais + tranche.
     * - un parent (tuteur) ne voit que les paiements de ses enfants ;
     * - le comptable voit tout ;
     * - les autres : null (accès refusé).
     */
    private function requetePourUtilisateur($utilisateur)
    {
        $requete = DB::table('paiements')
            ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
            ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
            ->join('frais', 'paiements.frais_id', '=', 'frais.id')
            ->leftJoin('tranches', 'paiements.tranche_id', '=', 'tranches.id');

        if ($utilisateur->getTable() === 'tuteurs') {
            $requete->where('enfants.tuteur_id', $utilisateur->id);
        } elseif ($utilisateur->getTable() !== 'users' || $utilisateur->role !== 'comptable') {
            return null;
        }

        return $requete;
    }

    /** Colonnes renvoyées au front-end. */
    private function colonnes(): array
    {
        return [
            'paiements.id',
            'paiements.reference_transaction as reference',
            'paiements.montant',
            'paiements.statut',
            'paiements.mode',
            'paiements.operateur',
            'paiements.numero_momo',
            'paiements.date_paiement as date',
            'paiements.created_at',
            'paiements.inscription_id',
            'paiements.tranche_id',
            'tranches.numero as tranche_numero',
            'frais.libelle as frais',
            'enfants.id as enfant_id',
            'enfants.matricule as enfant_matricule',
            'enfants.nom as enfant_nom',
            'enfants.prenom as enfant_prenom',
        ];
    }

    private function refuse()
    {
        return response()->json([
            'message' => 'Vous n’êtes pas autorisé à consulter ces paiements.',
        ], 403);
    }

    // GET /api/paiements  -> historique du parent, ou liste complète du comptable
    // Filtres facultatifs : ?statut=valide&operateur=MTN&date_debut=2026-12-01&date_fin=2026-12-31&reference=MOMO
    public function index(Request $request)
    {
        $requete = $this->requetePourUtilisateur($request->user());
        if (!$requete) {
            return $this->refuse();
        }

        if ($request->filled('statut')) {
            $requete->where('paiements.statut', $request->statut);
        }
        if ($request->filled('operateur')) {
            $requete->where('paiements.operateur', $request->operateur);
        }
        if ($request->filled('date_debut')) {
            $requete->whereDate('paiements.created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $requete->whereDate('paiements.created_at', '<=', $request->date_fin);
        }
        if ($request->filled('reference')) {
            $requete->where('paiements.reference_transaction', 'like', '%' . $request->reference . '%');
        }

        $paiements = $requete->select($this->colonnes())
            ->orderByDesc('paiements.id')
            ->get();

        return response()->json($paiements);
    }

    // GET /api/paiements/a-payer  -> enfants du parent, avec leurs tranches et le reste à payer
    // (suppose que la table classes a une colonne cycle_id ; à remplacer si Princilia fournit sa route)
    public function aPayer(Request $request)
    {
        $utilisateur = $request->user();
        if ($utilisateur->getTable() !== 'tuteurs') {
            return response()->json(['message' => 'Réservé aux parents.'], 403);
        }

        // Seules les inscriptions de l'année scolaire courante sont à payer
        $anneeCouranteId = DB::table('annees_scolaires')->where('est_courante', true)->value('id');

        $inscriptions = DB::table('inscriptions')
            ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
            ->join('classes', 'inscriptions.classe_id', '=', 'classes.id')
            ->where('enfants.tuteur_id', $utilisateur->id)
            ->where('inscriptions.annee_scolaire_id', $anneeCouranteId)
            ->select(
                'inscriptions.id as inscription_id',
                'inscriptions.annee_scolaire_id',
                'inscriptions.statut as statut_inscription',
                'classes.cycle_id',
                'enfants.id as enfant_id',
                'enfants.nom',
                'enfants.prenom'
            )
            ->get();

        $resultat = $inscriptions->map(function ($i) {
            $tranches = DB::table('tranches')
                ->join('frais', 'tranches.frais_id', '=', 'frais.id')
                ->where('frais.annee_scolaire_id', $i->annee_scolaire_id)
                ->where('frais.cycle_id', $i->cycle_id)
                ->whereIn('frais.statut_eleve', [$i->statut_inscription, 'tous'])
                ->orderBy('tranches.frais_id')
                ->orderBy('tranches.numero')
                ->select('tranches.id', 'tranches.numero', 'tranches.montant', 'tranches.date_limite', 'frais.libelle as frais')
                ->get()
                ->map(function ($t) use ($i) {
                    $paye = (int) DB::table('paiements')
                        ->where('inscription_id', $i->inscription_id)
                        ->where('tranche_id', $t->id)
                        ->where('statut', 'valide')
                        ->sum('montant');
                    $t->paye = $paye;
                    $t->reste = max(0, $t->montant - $paye);
                    return $t;
                });
            $articles = DB::table('frais')
                ->where('type', 'general')
                ->where('annee_scolaire_id', $i->annee_scolaire_id)
                ->where('cycle_id', $i->cycle_id)
                ->orderBy('libelle')
                ->select('id', 'libelle', 'montant')
                ->get()
                ->map(function ($a) use ($i) {
                    $paye = (int) DB::table('paiements')
                        ->where('inscription_id', $i->inscription_id)
                        ->where('frais_id', $a->id)
                        ->whereNull('tranche_id')
                        ->where('statut', 'valide')
                        ->sum('montant');
                    $a->paye = $paye;
                    $a->reste = max(0, $a->montant - $paye);
                    return $a;
                });

            return [
                'inscription_id' => $i->inscription_id,
                'enfant_id' => $i->enfant_id,
                'nom' => $i->nom,
                'prenom' => $i->prenom,
                'reste_total' => $tranches->sum('reste'),
                'tranches' => $tranches,
                'articles' => $articles,
            ];
        });

        return response()->json($resultat);
    }

    // POST /api/paiements  -> le parent lance un paiement MoMo (statut en_attente)
    public function store(Request $request)
    {
        $utilisateur = $request->user();
        if ($utilisateur->getTable() !== 'tuteurs') {
            return response()->json(['message' => 'Seul un parent peut effectuer un paiement.'], 403);
        }

        $donnees = $request->validate([
            'inscription_id' => 'required|integer|exists:inscriptions,id',
            'tranche_id'     => 'nullable|integer|exists:tranches,id|required_without:frais_id',
            'frais_id'       => 'nullable|integer|exists:frais,id|required_without:tranche_id',
            'operateur'      => 'required|in:MTN,Moov Africa,Celtiis',
            'numero_momo'    => 'required|string|min:8|max:20',
        ]);

        // L'inscription doit appartenir à un enfant de ce parent
        $inscription = DB::table('inscriptions')
            ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
            ->where('inscriptions.id', $donnees['inscription_id'])
            ->where('enfants.tuteur_id', $utilisateur->id)
            ->select('inscriptions.*')
            ->first();

        if (!$inscription) {
            return response()->json(['message' => 'Cet enfant n’est pas rattaché à votre compte.'], 403);
        }
        // Paiement d'un article (frais généraux)
        if (empty($donnees['tranche_id'])) {
            $cycleId = DB::table('classes')->where('id', $inscription->classe_id)->value('cycle_id');
            $article = DB::table('frais')
                ->where('id', $donnees['frais_id'])
                ->where('type', 'general')
                ->first();

            if (!$article
                || $article->annee_scolaire_id != $inscription->annee_scolaire_id
                || $article->cycle_id != $cycleId) {
                return response()->json(['message' => 'Article introuvable pour cet enfant.'], 422);
            }

            $dejaPaye = DB::table('paiements')
                ->where('inscription_id', $inscription->id)
                ->where('frais_id', $article->id)
                ->whereNull('tranche_id')
                ->where('statut', 'valide')
                ->sum('montant');

            $reste = $article->montant - $dejaPaye;
            if ($reste <= 0) {
                return response()->json(['message' => 'Cet article est déjà payé.'], 422);
            }

            $id = DB::table('paiements')->insertGetId([
                'inscription_id'        => $inscription->id,
                'frais_id'              => $article->id,
                'tranche_id'            => null,
                'montant'               => $reste,
                'mode'                  => 'momo',
                'operateur'             => $donnees['operateur'],
                'numero_momo'           => $donnees['numero_momo'],
                'reference_transaction' => 'MOMO-' . strtoupper(Str::random(10)),
                'statut'                => 'en_attente',
                'created_at'            => now(),
                'updated_at'            => now(),
            ]);

            return response()->json(DB::table('paiements')->find($id), 201);
        }
        $tranche = DB::table('tranches')
            ->join('frais', 'tranches.frais_id', '=', 'frais.id')
            ->where('tranches.id', $donnees['tranche_id'])
            ->select('tranches.*', 'frais.annee_scolaire_id')
            ->first();

        if ($tranche->annee_scolaire_id != $inscription->annee_scolaire_id) {
            return response()->json(['message' => 'Cette tranche ne correspond pas à l’année de l’inscription.'], 422);
        }

        $dejaPaye = DB::table('paiements')
            ->where('inscription_id', $inscription->id)
            ->where('tranche_id', $tranche->id)
            ->where('statut', 'valide')
            ->sum('montant');

        $reste = $tranche->montant - $dejaPaye;
        if ($reste <= 0) {
            return response()->json(['message' => 'Cette tranche est déjà payée.'], 422);
        }

        $id = DB::table('paiements')->insertGetId([
            'inscription_id'        => $inscription->id,
            'frais_id'              => $tranche->frais_id,
            'tranche_id'            => $tranche->id,
            'montant'               => $reste,
            'mode'                  => 'momo',
            'operateur'             => $donnees['operateur'],
            'numero_momo'           => $donnees['numero_momo'],
            'reference_transaction' => 'MOMO-' . strtoupper(Str::random(10)),
            'statut'                => 'en_attente',
            'created_at'            => now(),
            'updated_at'            => now(),
        ]);

        return response()->json(DB::table('paiements')->find($id), 201);
    }

    // POST /api/paiements/{id}/confirmer  -> SIMULATION de la réponse de l'opérateur MoMo
    // Corps facultatif : {"resultat": "valide"} ou {"resultat": "echoue"} pour forcer le résultat (démo).
    public function confirmer(Request $request, $id)
    {
        $utilisateur = $request->user();
        if ($utilisateur->getTable() !== 'tuteurs') {
            return response()->json(['message' => 'Seul un parent peut confirmer un paiement.'], 403);
        }

        $request->validate(['resultat' => 'nullable|in:valide,echoue']);

        $paiement = $this->requetePourUtilisateur($utilisateur)
            ->where('paiements.id', $id)
            ->select('paiements.id', 'paiements.statut')
            ->first();

        if (!$paiement) {
            return response()->json(['message' => 'Paiement introuvable.'], 404);
        }
        if ($paiement->statut !== 'en_attente') {
            return response()->json(['message' => 'Ce paiement a déjà été traité.'], 422);
        }

        // Simulation : 8 chances sur 10 de réussir, sauf si "resultat" est envoyé
        $statut = $request->input('resultat') ?? (rand(1, 10) <= 8 ? 'valide' : 'echoue');

        DB::table('paiements')->where('id', $id)->update([
            'statut'        => $statut,
            'date_paiement' => $statut === 'valide' ? now() : null,
            'updated_at'    => now(),
        ]);
        $paiementModele = Paiement::find($id);
        $notifications = app(NotificationService::class);

            if ($statut === 'valide') {
                $notifications->paiementValide($paiementModele);
            } else {
                $notifications->paiementEchoue($paiementModele);
            }

        return $this->show($request, $id);
    }

    // GET /api/paiements/{id}  -> détail d'un paiement (sert de reçu)
    public function show(Request $request, $id)
    {
        $requete = $this->requetePourUtilisateur($request->user());
        if (!$requete) {
            return $this->refuse();
        }

        $paiement = $requete->where('paiements.id', $id)
            ->select($this->colonnes())
            ->first();

        if (!$paiement) {
            return response()->json(['message' => 'Paiement introuvable.'], 404);
        }

        $paiement->numero_recu = 'REC-' . str_pad($paiement->id, 6, '0', STR_PAD_LEFT);

        return response()->json($paiement);
    }
}