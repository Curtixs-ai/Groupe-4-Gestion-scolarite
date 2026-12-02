<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $guarded = [];

    // Le parent de l'enfant
    public function parent()
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    // Les tranches de l'enfant
    public function tranches()
    {
        return $this->hasMany(Tranche::class);
    }

    // Total des tranches
    public function totalAPayer()
    {
        return $this->tranches()->sum('montant');
    }

    // Total des paiements validés
    public function totalPaye()
    {
        return Payment::whereIn('tranche_id', $this->tranches()->pluck('id'))
            ->where('statut', 'valide')
            ->sum('montant');
    }

    // Reste à payer
    public function resteAPayer()
    {
        return $this->totalAPayer() - $this->totalPaye();
    }
}