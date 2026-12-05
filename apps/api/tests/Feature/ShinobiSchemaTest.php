<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShinobiSchemaTest extends TestCase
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
        ]);
        $shinobi->elements()->attach(Element::create(['name' => 'Api', 'color' => '#FF0000']));

        return $shinobi;
    }

    public function test_relasi_shinobi(): void
    {
        $shinobi = $this->makeShinobi()->fresh();

        $this->assertSame('Desa A', $shinobi->village->name);
        $this->assertSame('Klan A', $shinobi->clan->name);
        $this->assertSame('Genin', $shinobi->rank->name);
        $this->assertSame(['Api'], $shinobi->elements->pluck('name')->all());
    }

    public function test_hapus_data_master_yang_dipakai_shinobi_ditolak_409(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $shinobi = $this->makeShinobi();
        Clan::create(['name' => 'Klan B', 'village_id' => $shinobi->village_id]);

        $cases = [
            "/api/villages/{$shinobi->village_id}" => 'Desa ini masih dipakai 2 klan.',
            "/api/clans/{$shinobi->clan_id}" => 'Klan ini masih dipakai 1 shinobi.',
            "/api/ranks/{$shinobi->rank_id}" => 'Peringkat ini masih dipakai 1 shinobi.',
            '/api/elements/'.$shinobi->elements->first()->id => 'Elemen ini masih dipakai 1 shinobi.',
        ];
        foreach ($cases as $url => $message) {
            $this->deleteJson($url)->assertStatus(409)->assertJsonPath('message', $message);
        }

        Clan::where('name', 'Klan B')->delete();
        Clan::where('name', 'Klan A')->update(['village_id' => Village::create(['name' => 'Desa B'])->id]);
        $this->deleteJson("/api/villages/{$shinobi->village_id}")
            ->assertStatus(409)->assertJsonPath('message', 'Desa ini masih dipakai 1 shinobi.');
    }

    public function test_migrasi_shinobi_bisa_di_rollback(): void
    {
        $this->artisan('migrate:rollback')->assertSuccessful();

        $this->assertFalse(Schema::hasTable('shinobis'));
        $this->assertFalse(Schema::hasTable('element_shinobi'));
    }
}
