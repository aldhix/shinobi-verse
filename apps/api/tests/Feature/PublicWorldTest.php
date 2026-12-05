<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicWorldTest extends TestCase
{
    use RefreshDatabase;

    private function makeShinobi(): Shinobi
    {
        $village = Village::create(['name' => 'Desa A']);
        $clan = Clan::create(['name' => 'Klan A', 'village_id' => $village->id]);
        $rank = Rank::create(['name' => 'Genin', 'level' => 1]);
        $shinobi = Shinobi::create([
            'name' => 'Raka',
            'village_id' => $village->id,
            'clan_id' => $clan->id,
            'rank_id' => $rank->id,
            'signature_jutsu' => 'Tebasan Angin',
            'bio' => 'Catatan pribadi',
        ]);
        $shinobi->elements()->attach(Element::create(['name' => 'Angin', 'color' => '#00FF00']));

        return $shinobi;
    }

    public function test_daftar_shinobi_publik_tanpa_login_dan_tanpa_bio(): void
    {
        $shinobi = $this->makeShinobi();

        $this->getJson('/api/public/shinobis')
            ->assertOk()
            ->assertExactJson([[
                'id' => $shinobi->id,
                'name' => 'Raka',
                'signature_jutsu' => 'Tebasan Angin',
                'photo_url' => null,
                'village' => ['id' => $shinobi->village_id, 'name' => 'Desa A'],
                'clan' => ['id' => $shinobi->clan_id, 'name' => 'Klan A'],
                'rank' => ['id' => $shinobi->rank_id, 'name' => 'Genin', 'level' => 1],
                'elements' => [['id' => $shinobi->elements->first()->id, 'name' => 'Angin', 'color' => '#00FF00']],
            ]]);
    }

    public function test_ringkasan_publik_tanpa_login(): void
    {
        $this->makeShinobi();

        $this->getJson('/api/public/stats')
            ->assertOk()
            ->assertJsonPath('totals', ['shinobi' => 1, 'villages' => 1, 'clans' => 1]);
    }

    public function test_endpoint_admin_tetap_wajib_login(): void
    {
        $this->getJson('/api/shinobis')->assertStatus(401);
        $this->getJson('/api/stats')->assertStatus(401);
    }

    public function test_publik_dibatasi_120_permintaan_per_menit_per_ip(): void
    {
        for ($i = 0; $i < 120; $i++) {
            $this->getJson('/api/public/stats')->assertOk();
        }
        $this->getJson('/api/public/stats')->assertStatus(429);
    }
}
