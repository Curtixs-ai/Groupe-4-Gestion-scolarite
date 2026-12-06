<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['annee_scolaire_id', 'cycle_id', 'type', 'libelle', 'statut_eleve', 'montant'])]
class Frais extends Model
{
    protected $table = 'frais';

    public function cycle()
    {
        return $this->belongsTo(Cycle::class);
    }

    public function tranches(){
        return $this->hasMany(Tranche::class)->orderBy('numero');
    }
}

 
