<?php

namespace Tests\Feature;

use App\Models\Shinobi;
use App\Services\ShinobiService;
use Tests\TestCase;

/** Staging/production: SHINOBI_DISK=s3 (bucket Laravel Cloud / R2). Tanpa jaringan: hanya membangun URL. */
class ShinobiStorageTest extends TestCase
{
    public function test_photo_url_uses_bucket_url_when_disk_is_s3(): void
    {
        config([
            'filesystems.shinobi_disk' => 's3',
            'filesystems.disks.s3' => [
                'driver' => 's3',
                'key' => 'test-key',
                'secret' => 'test-secret',
                'region' => 'auto',
                'bucket' => 'shinobi-test',
                'url' => 'https://bucket.example.test',
                'endpoint' => 'https://r2.example.test',
                'use_path_style_endpoint' => false,
            ],
        ]);

        $shinobi = new Shinobi;
        $shinobi->photo_path = 'shinobi/foto.jpg';

        $this->assertSame(
            'https://bucket.example.test/shinobi/foto.jpg',
            app(ShinobiService::class)->photoUrl($shinobi),
        );
    }
}
