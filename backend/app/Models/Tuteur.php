<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tuteur extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'tuteurs';

    protected $fillable = [
        'nom',
        'prenom',
        'telephone',
        'email',
        'password',
        'telephone_verifie_le',
        'actif',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'telephone_verifie_le' => 'datetime',
            'actif' => 'boolean',
        ];
    }

    public function enfants(): HasMany
    {
        return $this->hasMany(Enfant::class, 'tuteur_id');
    }
}
