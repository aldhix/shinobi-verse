<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Support\Arr;

// Data shinobi untuk Dunia publik: tanpa bio dan tanpa info internal.
class PublicShinobiResource extends ShinobiResource
{
    public function toArray(Request $request): array
    {
        return Arr::except(parent::toArray($request), ['bio', 'updated_at']);
    }
}
