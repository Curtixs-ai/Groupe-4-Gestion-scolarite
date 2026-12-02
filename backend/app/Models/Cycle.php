<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cycle extends Model
{
    protected $fillable = ['libelle'];

    public function classes()
    {
        return $this->hasMany(Classe::class);
    }
}
