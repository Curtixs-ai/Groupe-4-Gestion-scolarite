<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaiementController extends Controller
{
    public function index(Request $request)
    {
        $utilisateur = $request->user();

        $requete = DB::table('paiements')
            ->join('inscriptions', 'paiements.inscription_id', '=', 'inscriptions.id')
            ->join('enfants', 'inscriptions.enfant_id', '=', 'enfants.id');

        if ($utilisateur->getTable() === 'tuteurs') {
            $requete->where('enfants.tuteur_id', $utilisateur->id);
        } elseif (
            $utilisateur->getTable() !== 'users'
            || $utilisateur->role !== 'comptable'
        ) {
            return response()->json([
                'message' => 'Vous n’êtes pas autorisé à consulter ces paiements.',
            ], 403);
        }

        $paiements = $requete->select(
            'paiements.id',
            'paiements.reference_transaction as reference',
            'paiements.montant',
            'paiements.statut',
            'paiements.date_paiement as date',
            'enfants.id as enfant_id',
            'enfants.nom as enfant_nom',
            'enfants.prenom as enfant_prenom'
        )->get();

        return response()->json($paiements);
    }
}