<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Clan extends Model
{
    protected $fillable = ['name', 'village_id', 'description'];

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }
}
