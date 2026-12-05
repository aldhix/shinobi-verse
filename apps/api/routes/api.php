<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MasterData\ClanController;
use App\Http\Controllers\Api\MasterData\ElementController;
use App\Http\Controllers\Api\MasterData\RankController;
use App\Http\Controllers\Api\MasterData\VillageController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok', 'app' => 'Shinobi Verse']);

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('villages', VillageController::class);
    Route::apiResource('clans', ClanController::class);
    Route::apiResource('ranks', RankController::class);
    Route::apiResource('elements', ElementController::class);
});
