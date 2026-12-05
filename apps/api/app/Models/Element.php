<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Element extends Model
{
    protected $fillable = ['name', 'color'];

    public function shinobis(): BelongsToMany
    {
        return $this->belongsToMany(Shinobi::class);
    }
}
