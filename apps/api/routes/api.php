<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MasterData\ClanController;
use App\Http\Controllers\Api\MasterData\ElementController;
use App\Http\Controllers\Api\MasterData\RankController;
use App\Http\Controllers\Api\MasterData\VillageController;
use App\Http\Controllers\Api\PublicWorldController;
use App\Http\Controllers\Api\ShinobiController;
use App\Http\Controllers\Api\StatsController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok', 'app' => 'Shinobi Verse']);

// Dunia publik: baca-saja, tanpa login, dibatasi per IP.
Route::middleware('throttle:public')->prefix('public')->group(function () {
    Route::get('/shinobis', PublicWorldController::class);
    Route::get('/stats', StatsController::class);
});

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/stats', StatsController::class);

    Route::apiResource('villages', VillageController::class);
    Route::apiResource('clans', ClanController::class);
    Route::apiResource('ranks', RankController::class);
    Route::apiResource('elements', ElementController::class);

    Route::apiResource('shinobis', ShinobiController::class);
    Route::delete('shinobis/{shinobi}/photo', [ShinobiController::class, 'destroyPhoto']);
});
