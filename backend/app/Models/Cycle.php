<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cycle extends Model
{
    protected $table = 'cycles';
    protected $fillable = ['libelle'];

    public function classes(): HasMany
    {
        return $this->hasMany(Classe::class, 'cycle_id');
    }
}
