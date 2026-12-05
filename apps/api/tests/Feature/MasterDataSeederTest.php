<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Village;
use Database\Seeders\MasterDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class MasterDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_mengisi_data_contoh_dan_idempoten(): void
    {
        $this->seed(MasterDataSeeder::class);
        $counts = [Village::count(), Clan::count(), Rank::count(), Element::count()];

        $this->seed(MasterDataSeeder::class);

        $this->assertSame($counts, [Village::count(), Clan::count(), Rank::count(), Element::count()]);
        $this->assertGreaterThan(0, min($counts));
        $this->assertNotNull(Clan::first()->village);
        $this->assertMatchesRegularExpression('/^#[0-9A-F]{6}$/', Element::first()->color);
    }

    public function test_migrasi_bisa_di_rollback(): void
    {
        $this->artisan('migrate:rollback')->assertSuccessful();

        foreach (['villages', 'clans', 'ranks', 'elements'] as $table) {
            $this->assertFalse(Schema::hasTable($table), "$table masih ada");
        }
    }
}
