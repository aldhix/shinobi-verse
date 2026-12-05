<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StatsTest extends TestCase
{
    use RefreshDatabase;

    public function test_tanpa_login_ditolak_401(): void
    {
        $this->getJson('/api/stats')->assertStatus(401);
    }

    public function test_total_dan_statistik_per_peringkat_urut_level(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $desaA = Village::create(['name' => 'Desa A']);
        Village::create(['name' => 'Desa B']);
        $klan = Clan::create(['name' => 'Klan A', 'village_id' => $desaA->id]);
        $kage = Rank::create(['name' => 'Kage', 'level' => 5]);
        $genin = Rank::create(['name' => 'Genin', 'level' => 1]);
        $chunin = Rank::create(['name' => 'Chunin', 'level' => 2]);
        foreach (['Raka', 'Sena', 'Bayu'] as $i => $name) {
            Shinobi::create([
                'name' => $name,
                'village_id' => $desaA->id,
                'clan_id' => $klan->id,
                'rank_id' => $i === 0 ? $kage->id : $genin->id,
            ]);
        }

        $this->getJson('/api/stats')
            ->assertOk()
            ->assertExactJson([
                'totals' => ['shinobi' => 3, 'villages' => 2, 'clans' => 1],
                'ranks' => [
                    ['id' => $genin->id, 'name' => 'Genin', 'level' => 1, 'count' => 2],
                    ['id' => $chunin->id, 'name' => 'Chunin', 'level' => 2, 'count' => 0],
                    ['id' => $kage->id, 'name' => 'Kage', 'level' => 5, 'count' => 1],
                ],
            ]);
    }

    public function test_data_kosong_semua_nol(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/stats')
            ->assertOk()
            ->assertExactJson([
                'totals' => ['shinobi' => 0, 'villages' => 0, 'clans' => 0],
                'ranks' => [],
            ]);
    }
}
