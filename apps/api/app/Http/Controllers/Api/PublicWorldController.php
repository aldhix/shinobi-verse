<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicShinobiResource;
use App\Services\ShinobiService;

// Dunia publik (tanpa login): daftar shinobi baca-saja (ringkasan memakai StatsController).
class PublicWorldController extends Controller
{
    public function __invoke(ShinobiService $shinobis)
    {
        return PublicShinobiResource::collection($shinobis->all());
    }
}
