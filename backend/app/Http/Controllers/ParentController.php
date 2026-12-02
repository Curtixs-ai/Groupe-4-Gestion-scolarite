<?php

namespace App\Http\Controllers;

use App\Models\Student;

class ParentController extends Controller
{
    // Liste des enfants d'un parent avec le reste à payer
    public function enfants($parentId)
    {
        $enfants = Student::where('parent_id', $parentId)->get()->map(function ($enfant) {
            return [
                'id' => $enfant->id,
                'nom' => $enfant->nom,
                'prenom' => $enfant->prenom,
                'classe' => $enfant->classe,
                'total_a_payer' => $enfant->totalAPayer(),
                'total_paye' => $enfant->totalPaye(),
                'reste_a_payer' => $enfant->resteAPayer(),
            ];
        });

        return response()->json($enfants);
    }
}