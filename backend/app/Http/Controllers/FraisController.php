<?php

namespace App\Http\Controllers;



use App\Models\Frais;
use Illuminate\Http\Request;

class FraisController extends Controller
{
    public function index()
    {
        return Frais::with(['cycle' , 'tranches'])->get();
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

    public function storeTranche(Request $request, Frais $frais){
         $data = $request->validate([
         'numero' => 'required|integer|min:1',
         'montant' => 'required|integer|min:0',
         'date_limite' => 'nullable|date',
    ]);

         return $frais->tranches()->create($data);
    }
}
