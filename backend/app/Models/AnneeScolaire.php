<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnneeScolaire extends Model
{
    protected $table = 'annees_scolaires';

protected $fillable = ['libelle', 'date_debut', 'date_fin', 'est_courante'];

protected $casts = [
    'date_debut' => 'date',
    'date_fin' => 'date',
    'est_courante' => 'boolean',
];
}
