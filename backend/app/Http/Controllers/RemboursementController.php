<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Paiement;
use Illuminate\Support\Facades\DB;
use App\Models\Remboursement;

class RemboursementController extends Controller
{
    public function store(Request $request)
    {
        $donneesValidees = $request->validate([
            'paiement_id' => ['required', 'integer', 'exists:paiements,id'],
            'montant' => ['required', 'integer', 'min:1'],
            'motif' => ['required', 'string'],
        ]);
        $paiement = Paiement::findOrFail($donneesValidees['paiement_id']);
        $utilisateur = $request->user();

        if ($utilisateur->getTable() !== 'tuteurs') {
        return response()->json([
            'message' => 'Cette action est réservée aux comptes tuteurs.',
        ], 403);
        }

        $possedePaiement = DB::table('paiements')
        ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
        ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
        ->where('paiements.id', $paiement->id)
        ->where('enfants.tuteur_id', $utilisateur->id)
        ->exists();

        if (! $possedePaiement) {
        return response()->json([
            'message' => 'Ce paiement ne concerne pas un de vos enfants.',
        ], 403);
        } 

        
        if ($paiement->statut !== 'valide') {
            return response()->json([
                'message' => 'Seuls les paiements validés peuvent faire l’objet d’une demande de remboursement.',
            ], 422);
        }

        if ($donneesValidees['montant'] > $paiement->montant) {
            return response()->json([
                'message' => 'Le montant demandé dépasse celui du paiement.',
            ], 422);
        }

 
        $montantDejaReserve = Remboursement::where('paiement_id', $paiement->id)
        ->whereIn('statut', ['en_attente', 'valide'])
        ->sum('montant');

        if ($donneesValidees['montant'] + $montantDejaReserve > $paiement->montant) {
            return response()->json([
                'message' => 'Le montant demandé dépasse le montant encore disponible pour ce paiement.',
            ], 422);
        }

        $remboursement = new Remboursement();
        $remboursement->paiement_id = $paiement->id;
        $remboursement->montant = $donneesValidees['montant'];
        $remboursement->motif = $donneesValidees['motif'];
        $remboursement->statut = 'en_attente';
        $remboursement->save();

        return response()->json([
            'message' => 'Votre demande de remboursement a été enregistrée.',
            'remboursement' => $remboursement,
        ], 201);

       
    }

    public function valider(Request $request, int $id)
    {
    $utilisateur = $request->user();

    if ($utilisateur->getTable() !== 'users' || $utilisateur->role !== 'comptable') {
        return response()->json([
            'message' => 'Cette action est réservée au comptable.',
        ], 403);
    }

    $remboursement = Remboursement::findOrFail($id);

    if ($remboursement->statut !== 'en_attente') {
        return response()->json([
            'message' => 'Seules les demandes en attente peuvent être validées.',
        ], 422);
    }

    $remboursement->statut = 'valide';
    $remboursement->traite_par = $utilisateur->id;
    $remboursement->date_traitement = now();
    $remboursement->save();
    $this->notifierTuteur(
    $remboursement,
    'remboursement_valide',
    'Remboursement validé',
    'Votre demande de remboursement a été acceptée.'
    );

    return response()->json([
        'message' => 'La demande de remboursement a été validée.',
        'remboursement' => $remboursement,
    ]);
    }

    public function refuser(Request $request, int $id)
    {
    $utilisateur = $request->user();

    if ($utilisateur->getTable() !== 'users' || $utilisateur->role !== 'comptable') {
        return response()->json([
            'message' => 'Cette action est réservée au comptable.',
        ], 403);
    }

    $donneesValidees = $request->validate([
        'motif_refus' => ['required', 'string', 'max:255'],
    ]);

    $remboursement = Remboursement::findOrFail($id);

    if ($remboursement->statut !== 'en_attente') {
        return response()->json([
            'message' => 'Seules les demandes en attente peuvent être refusées.',
        ], 422);
    }

    $remboursement->statut = 'refuse';
    $remboursement->motif_refus = $donneesValidees['motif_refus'];
    $remboursement->traite_par = $utilisateur->id;
    $remboursement->date_traitement = now();
    $remboursement->save();
    $this->notifierTuteur(
    $remboursement,
    'remboursement_refuse',
    'Remboursement refusé',
    'Votre demande de remboursement a été refusée.'
    );

    return response()->json([
        'message' => 'La demande de remboursement a été refusée.',
        'remboursement' => $remboursement,
    ]);
    }

    public function index(Request $request)
    {
    $utilisateur = $request->user();

    if ($utilisateur->getTable() === 'tuteurs') {
        $remboursements = DB::table('remboursements')
            ->join('paiements', 'remboursements.paiement_id', '=', 'paiements.id')
            ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
            ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
            ->where('enfants.tuteur_id', $utilisateur->id)
            ->select(
                'remboursements.*',
                'enfants.nom as enfant_nom',
                'enfants.prenom as enfant_prenom'
    )
            ->get();

        return response()->json($remboursements);
    }

    if ($utilisateur->getTable() === 'users' && $utilisateur->role === 'comptable') {
    $remboursements = DB::table('remboursements')
        ->join('paiements', 'remboursements.paiement_id', '=', 'paiements.id')
        ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
        ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
        ->select(
            'remboursements.*',
            'enfants.nom as enfant_nom',
            'enfants.prenom as enfant_prenom'
        )
        ->get();

    return response()->json($remboursements);
 }

    return response()->json([
        'message' => 'Vous n’êtes pas autorisé à consulter ces demandes.',
    ], 403);
    }

    private function notifierTuteur(
    Remboursement $remboursement,
    string $type,
    string $titre,
    string $message
    ): void {
    $tuteurId = DB::table('paiements')
        ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
        ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id')
        ->where('paiements.id', $remboursement->paiement_id)
        ->value('enfants.tuteur_id');

    if (! $tuteurId) {
        return;
    }

    DB::table('notifications_parents')->insert([
        'tuteur_id' => $tuteurId,
        'type' => $type,
        'titre' => $titre,
        'message' => $message,
        'paiement_id' => $remboursement->paiement_id,
        'remboursement_id' => $remboursement->id,
        'canal' => 'application',
        'statut_envoi' => 'envoye',
        'envoye_le' => now(),
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}
}
