<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Tranche;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    // Étape 1 : le parent lance le paiement (statut en attente)
    public function store(Request $request)
    {
        $data = $request->validate([
            'tranche_id' => 'required|exists:tranches,id',
            'parent_id'  => 'required|exists:users,id',
            'operateur'  => 'required|in:MTN,Moov,Celtiis',
            'telephone'  => 'required|string',
        ]);

        $tranche = Tranche::findOrFail($data['tranche_id']);

        $dejaPaye = $tranche->payments()->where('statut', 'valide')->sum('montant');
        $reste = $tranche->montant - $dejaPaye;

        if ($reste <= 0) {
            return response()->json(['message' => 'Cette tranche est déjà payée'], 422);
        }

        $payment = Payment::create([
            'tranche_id' => $tranche->id,
            'parent_id'  => $data['parent_id'],
            'montant'    => $reste,
            'operateur'  => $data['operateur'],
            'telephone'  => $data['telephone'],
            'reference'  => 'MOMO-' . strtoupper(Str::random(10)),
            'statut'     => 'en_attente',
        ]);

        return response()->json($payment, 201);
    }

    // Étape 2 : simulation de la réponse de MoMo (valide ou échoué)
    public function confirmer($id)
    {
        $payment = Payment::findOrFail($id);

        if ($payment->statut !== 'en_attente') {
            return response()->json(['message' => 'Paiement déjà traité'], 422);
        }

        $reussi = rand(1, 10) <= 8;

        $payment->update([
            'statut'  => $reussi ? 'valide' : 'echoue',
            'paye_le' => $reussi ? now() : null,
        ]);

        return response()->json($payment);
    }

    // Reçu d'un paiement validé
    public function recu($id)
    {
        $payment = Payment::with('tranche.student', 'parent')->findOrFail($id);

        if ($payment->statut !== 'valide') {
            return response()->json(['message' => 'Reçu disponible uniquement pour un paiement validé'], 422);
        }

        $eleve = $payment->tranche->student;

        return response()->json([
            'numero_recu' => 'REC-' . str_pad($payment->id, 6, '0', STR_PAD_LEFT),
            'reference'   => $payment->reference,
            'date'        => $payment->paye_le,
            'parent'      => $payment->parent->name,
            'eleve'       => $eleve->prenom . ' ' . $eleve->nom,
            'classe'      => $eleve->classe,
            'tranche'     => $payment->tranche->libelle,
            'montant'     => $payment->montant,
            'operateur'   => $payment->operateur,
            'telephone'   => $payment->telephone,
            'statut'      => $payment->statut,
        ]);
    }

    // Historique des paiements d'un parent
    public function historique($parentId)
    {
        $paiements = Payment::with('tranche.student')
            ->where('parent_id', $parentId)
            ->latest()
            ->get()
            ->map(function ($p) {
                return [
                    'id'        => $p->id,
                    'reference' => $p->reference,
                    'eleve'     => $p->tranche->student->prenom . ' ' . $p->tranche->student->nom,
                    'tranche'   => $p->tranche->libelle,
                    'montant'   => $p->montant,
                    'operateur' => $p->operateur,
                    'statut'    => $p->statut,
                    'date'      => $p->paye_le ?? $p->created_at,
                ];
            });

        return response()->json($paiements);
    }

    // Liste de tous les paiements (comptable), avec filtres
    public function index(Request $request)
    {
        $query = Payment::with('tranche.student', 'parent')->latest();

        if ($request->user()->role !== 'comptable') {
            return response()->json(['message' => 'Accès réservé au comptable'], 403);
        }

        if ($request->filled('statut')) {
            $query->where('statut', $request->statut);
        }

        if ($request->filled('operateur')) {
            $query->where('operateur', $request->operateur);
        }

        if ($request->filled('date_debut')) {
            $query->whereDate('created_at', '>=', $request->date_debut);
        }
        if ($request->filled('date_fin')) {
            $query->whereDate('created_at', '<=', $request->date_fin);
        }

        if ($request->filled('reference')) {
            $query->where('reference', 'like', '%' . $request->reference . '%');
        }

        $paiements = $query->get()->map(function ($p) {
            return [
                'id'        => $p->id,
                'reference' => $p->reference,
                'parent'    => $p->parent->name,
                'eleve'     => $p->tranche->student->prenom . ' ' . $p->tranche->student->nom,
                'classe'    => $p->tranche->student->classe,
                'tranche'   => $p->tranche->libelle,
                'montant'   => $p->montant,
                'operateur' => $p->operateur,
                'statut'    => $p->statut,
                'date'      => $p->created_at,
            ];
        });

        return response()->json([
            'total_paiements' => $paiements->count(),
            'total_valide'    => $paiements->where('statut', 'valide')->sum('montant'),
            'paiements'       => $paiements,
        ]);
    }
}