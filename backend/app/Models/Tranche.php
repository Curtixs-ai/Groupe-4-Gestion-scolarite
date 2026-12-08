<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tranche extends Model
{
    protected $fillable = ['frais_id', 'numero', 'montant', 'date_limite'];

    protected $casts = [
        'date_limite' => 'date',
    ];

    public function frais()
    {
        return $this->belongsTo(Frais::class);
    }
}
