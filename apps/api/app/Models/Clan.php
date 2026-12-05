<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Clan extends Model
{
    protected $fillable = ['name', 'village_id', 'description'];

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function shinobis(): HasMany
    {
        return $this->hasMany(Shinobi::class);
    }
}
