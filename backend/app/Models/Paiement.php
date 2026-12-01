<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Paiement extends Model
{
 public function remboursements() : HasMany
 {
    return $this->hasMany(Remboursement::class, 'paiement_id');
 }   
}

