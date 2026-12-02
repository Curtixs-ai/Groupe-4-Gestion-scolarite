<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
 public function remboursements() : HasMany
 {
    return $this->hasMany(Remboursement::class, 'paiement_id');
 }   

 public function inscription(): BelongsTo
 {
    return $this->belongsTo(Inscription::class, 'inscription_id');
 }
}

