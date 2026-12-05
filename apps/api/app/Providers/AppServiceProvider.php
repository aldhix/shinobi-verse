<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Respons API berupa objek/array langsung, sama seperti endpoint data master.
        JsonResource::withoutWrapping();

        // Login: maks. 5/menit per email + IP, dan 20/menit per IP (cegah tebak banyak email).
        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(5)->by('email:'.strtolower((string) $request->input('email')).'|'.$request->ip()),
            Limit::perMinute(20)->by('ip:'.$request->ip()),
        ]);

        // Dunia publik: polling 2 endpoint tiap ±10 detik ≈ 12/menit; 120/menit per IP memberi ruang beberapa tab.
        RateLimiter::for('public', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));
    }
}
