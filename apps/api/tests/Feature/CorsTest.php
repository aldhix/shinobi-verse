<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorsTest extends TestCase
{
    public function test_allowed_origin_gets_cors_header(): void
    {
        config(['cors.allowed_origins' => ['https://web.example.com']]);

        $this->getJson('/api/health', ['Origin' => 'https://web.example.com'])
            ->assertHeader('Access-Control-Allow-Origin', 'https://web.example.com');
    }

    public function test_unknown_origin_is_not_allowed(): void
    {
        config(['cors.allowed_origins' => ['https://web.example.com']]);

        $response = $this->getJson('/api/health', ['Origin' => 'https://evil.example.com']);

        $this->assertNotSame('https://evil.example.com', $response->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_origins_are_read_from_env_list(): void
    {
        // Laravel membaca env dari $_SERVER/$_ENV lebih dulu; set di sana agar .env lokal tidak berpengaruh.
        $key = 'CORS_ALLOWED_ORIGINS';
        $backup = [$_SERVER[$key] ?? null, $_ENV[$key] ?? null];
        $_SERVER[$key] = $_ENV[$key] = 'https://a.test, https://b.test';

        try {
            $config = require config_path('cors.php');
        } finally {
            [$server, $env] = $backup;
            if ($server === null) {
                unset($_SERVER[$key]);
            } else {
                $_SERVER[$key] = $server;
            }
            if ($env === null) {
                unset($_ENV[$key]);
            } else {
                $_ENV[$key] = $env;
            }
        }

        $this->assertSame(['https://a.test', 'https://b.test'], $config['allowed_origins']);
    }
}
