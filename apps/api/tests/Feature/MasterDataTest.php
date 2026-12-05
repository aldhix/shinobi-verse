<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class MasterDataTest extends TestCase
{
    use RefreshDatabase;

    private function login(): void
    {
        Sanctum::actingAs(User::factory()->create());
    }

    public static function endpoints(): array
    {
        return [['villages'], ['clans'], ['ranks'], ['elements']];
    }

    #[DataProvider('endpoints')]
    public function test_tanpa_login_ditolak_401(string $endpoint): void
    {
        $this->getJson("/api/$endpoint")->assertUnauthorized();
        $this->postJson("/api/$endpoint", [])->assertUnauthorized();
    }

    public function test_crud_desa(): void
    {
        $this->login();

        $id = $this->postJson('/api/villages', ['name' => 'Desa Uji', 'description' => 'Contoh'])
            ->assertCreated()->assertJsonPath('name', 'Desa Uji')->json('id');

        $this->getJson('/api/villages')->assertOk()->assertJsonPath('0.name', 'Desa Uji');
        $this->putJson("/api/villages/$id", ['name' => 'Desa Uji'])->assertOk(); // nama sendiri bukan duplikat
        $this->putJson("/api/villages/$id", ['name' => 'Desa Baru'])->assertOk()->assertJsonPath('name', 'Desa Baru');
        $this->deleteJson("/api/villages/$id")->assertNoContent();
        $this->assertDatabaseCount('villages', 0);
    }

    public function test_validasi_nama_kosong_dan_duplikat(): void
    {
        $this->login();
        Village::create(['name' => 'Desa Ada']);

        $this->postJson('/api/villages', ['name' => ''])
            ->assertUnprocessable()->assertJsonPath('errors.name.0', 'Nama wajib diisi.');
        $this->postJson('/api/villages', ['name' => 'Desa Ada'])
            ->assertUnprocessable()->assertJsonPath('errors.name.0', 'Nama ini sudah dipakai.');
    }

    public function test_klan_wajib_desa_yang_ada_dan_memuat_desanya(): void
    {
        $this->login();
        $village = Village::create(['name' => 'Desa A']);

        $this->postJson('/api/clans', ['name' => 'Klan X', 'village_id' => 999])
            ->assertUnprocessable()->assertJsonPath('errors.village_id.0', 'Desa tidak ditemukan.');
        $this->postJson('/api/clans', ['name' => 'Klan X', 'village_id' => $village->id])->assertCreated();

        $this->getJson('/api/clans')->assertOk()->assertJsonPath('0.village.name', 'Desa A');
    }

    public function test_peringkat_urut_tingkat_dan_tingkat_unik(): void
    {
        $this->login();
        Rank::create(['name' => 'Tinggi', 'level' => 3]);
        Rank::create(['name' => 'Rendah', 'level' => 1]);

        $this->getJson('/api/ranks')->assertJsonPath('0.name', 'Rendah')->assertJsonPath('1.name', 'Tinggi');
        $this->postJson('/api/ranks', ['name' => 'Lain', 'level' => 3])
            ->assertUnprocessable()->assertJsonPath('errors.level.0', 'Tingkat ini sudah dipakai.');
    }

    public function test_warna_elemen_harus_hex(): void
    {
        $this->login();

        $this->postJson('/api/elements', ['name' => 'Es', 'color' => 'biru'])
            ->assertUnprocessable()->assertJsonPath('errors.color.0', 'Warna harus kode hex, mis. #2E86DE.');
        $this->postJson('/api/elements', ['name' => 'Es', 'color' => '#a1b2c3'])
            ->assertCreated()->assertJsonPath('color', '#A1B2C3');
    }

    public function test_hapus_desa_yang_dipakai_klan_ditolak_409(): void
    {
        $this->login();
        $village = Village::create(['name' => 'Desa A']);
        Clan::create(['name' => 'K1', 'village_id' => $village->id]);
        Clan::create(['name' => 'K2', 'village_id' => $village->id]);

        $this->deleteJson("/api/villages/{$village->id}")
            ->assertStatus(409)->assertJsonPath('message', 'Desa ini masih dipakai 2 klan.');
        $this->assertDatabaseHas('villages', ['id' => $village->id]);
    }

    public function test_data_tidak_ada_404(): void
    {
        $this->login();

        $this->putJson('/api/elements/999', ['name' => 'X', 'color' => '#000000'])->assertNotFound();
        $this->assertSame(0, Element::count());
    }
}
