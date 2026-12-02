<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $guarded = [];

    public function tranche()
    {
        return $this->belongsTo(Tranche::class);
    }

    public function parent()
    {
        return $this->belongsTo(User::class, 'parent_id');
    }
}