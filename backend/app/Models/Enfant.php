<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Enfant extends Model
{
    protected $table = 'enfants';

    protected $fillable = [
        'matricule',
        'nom',
        'prenom',
        'date_naissance',
        'telephone_parent',
        'email_parent',
        'tuteur_id',
        'sexe',
    ];

    protected function casts(): array
    {
        return [
            'date_naissance' => 'date',
        ];
    }

    public function tuteur(): BelongsTo
    {
        return $this->belongsTo(Tuteur::class, 'tuteur_id');
    }

    public function inscriptions(): HasMany
    {
        return $this->hasMany(Inscription::class, 'enfant_id');
    }
}
