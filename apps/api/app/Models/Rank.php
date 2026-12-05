<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rank extends Model
{
    protected $fillable = ['name', 'level'];

    protected function casts(): array
    {
        return ['level' => 'integer'];
    }

    public function shinobis(): HasMany
    {
        return $this->hasMany(Shinobi::class);
    }
}
