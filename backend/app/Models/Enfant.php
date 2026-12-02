<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Enfant extends Model
{
    protected $table = 'enfants';

    protected $fillable = [
        'matricule', 'nom', 'prenom', 'date_naissance',
        'telephone_parent', 'email_parent', 'tuteur_id', 'sexe',
    ];
}
