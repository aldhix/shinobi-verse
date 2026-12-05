<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Village extends Model
{
    protected $fillable = ['name', 'description'];

    public function clans(): HasMany
    {
        return $this->hasMany(Clan::class);
    }

    public function shinobis(): HasMany
    {
        return $this->hasMany(Shinobi::class);
    }
}
