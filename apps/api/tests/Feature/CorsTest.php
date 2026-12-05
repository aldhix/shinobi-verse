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
        putenv('CORS_ALLOWED_ORIGINS=https://a.test, https://b.test');
        $config = require config_path('cors.php');
        putenv('CORS_ALLOWED_ORIGINS');

        $this->assertSame(['https://a.test', 'https://b.test'], $config['allowed_origins']);
    }
}
