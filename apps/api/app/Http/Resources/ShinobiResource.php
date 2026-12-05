<?php

namespace App\Http\Resources;

use App\Models\Shinobi;
use App\Services\ShinobiService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Shinobi */
class ShinobiResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'signature_jutsu' => $this->signature_jutsu,
            'bio' => $this->bio,
            'photo_url' => app(ShinobiService::class)->photoUrl($this->resource),
            'village' => $this->village?->only('id', 'name'),
            'clan' => $this->clan?->only('id', 'name'),
            'rank' => $this->rank?->only('id', 'name', 'level'),
            'elements' => $this->elements->map->only('id', 'name', 'color')->values(),
            'updated_at' => $this->updated_at,
        ];
    }
}
