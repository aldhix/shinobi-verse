<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Shinobi extends Model
{
    protected $table = 'shinobis';

    protected $fillable = ['name', 'village_id', 'clan_id', 'rank_id', 'signature_jutsu', 'bio', 'photo_path'];

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class);
    }

    public function clan(): BelongsTo
    {
        return $this->belongsTo(Clan::class);
    }

    public function rank(): BelongsTo
    {
        return $this->belongsTo(Rank::class);
    }

    public function elements(): BelongsToMany
    {
        return $this->belongsToMany(Element::class)->orderBy('name');
    }
}
