<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Classe extends Model
{
    protected $fillable = ['cycle_id', 'libelle'];

public function cycle()
{
    return $this->belongsTo(Cycle::class);
}
}
