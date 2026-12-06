<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Inscription extends Model
{
    protected $table = 'inscriptions';

    protected $fillable = [
        'enfant_id',
        'annee_scolaire_id',
        'classe_id',
        'statut',
    ];

    public function enfant(): BelongsTo
    {
        return $this->belongsTo(Enfant::class, 'enfant_id');
    }

    /** Le modèle Classe est fourni par le responsable de la partie commune. */
    public function classe(): BelongsTo
    {
        return $this->belongsTo(Classe::class, 'classe_id');
    }

    /** Le modèle AnneeScolaire est fourni par le responsable de la partie commune. */
    public function anneeScolaire(): BelongsTo
    {
        return $this->belongsTo(AnneeScolaire::class, 'annee_scolaire_id');
    }
        public function paiements()
    {
        return $this->hasMany(Paiement::class, 'inscription_id');
    }
}
