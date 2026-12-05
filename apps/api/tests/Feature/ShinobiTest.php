<?php

namespace Tests\Feature;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\User;
use App\Models\Village;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShinobiTest extends TestCase
{
    use RefreshDatabase;

    private Village $village;

    private Clan $clan;

    private Rank $rank;

    private Element $fire;

    private Element $water;

    protected function setUp(): void
    {
        parent::setUp();
        config(['filesystems.shinobi_disk' => 'public']);
        Storage::fake('public');

        $this->village = Village::create(['name' => 'Desa A']);
        $this->clan = Clan::create(['name' => 'Klan A', 'village_id' => $this->village->id]);
        $this->rank = Rank::create(['name' => 'Genin', 'level' => 1]);
        $this->fire = Element::create(['name' => 'Api', 'color' => '#FF0000']);
        $this->water = Element::create(['name' => 'Air', 'color' => '#0000FF']);
    }

    private function login(): void
    {
        Sanctum::actingAs(User::factory()->create());
    }

    private function payload(array $extra = []): array
    {
        return [
            'name' => 'Raka',
            'village_id' => $this->village->id,
            'clan_id' => $this->clan->id,
            'rank_id' => $this->rank->id,
            'element_ids' => [$this->fire->id, $this->water->id],
            'signature_jutsu' => 'Pusaran Bara',
            'bio' => 'Ninja muda dari desa A.',
            ...$extra,
        ];
    }

    public function test_tanpa_login_ditolak_401(): void
    {
        $this->getJson('/api/shinobis')->assertUnauthorized();
        $this->postJson('/api/shinobis', [])->assertUnauthorized();
    }

    public function test_tambah_dengan_foto_dan_daftar_memuat_relasi(): void
    {
        $this->login();

        $res = $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('raka.jpg')]), ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('name', 'Raka')
            ->assertJsonPath('village.name', 'Desa A')
            ->assertJsonPath('clan.name', 'Klan A')
            ->assertJsonPath('rank.name', 'Genin')
            ->assertJsonPath('elements.0.name', 'Air')
            ->assertJsonPath('elements.1.color', '#FF0000');

        $path = Shinobi::first()->photo_path;
        Storage::disk('public')->assertExists($path);
        $this->assertStringEndsWith($path, $res->json('photo_url'));
        $this->assertArrayNotHasKey('photo_path', $res->json());

        $this->getJson('/api/shinobis')->assertOk()->assertJsonCount(1)->assertJsonPath('0.name', 'Raka');
    }

    public function test_ubah_mengganti_foto_lama_dan_elemen(): void
    {
        $this->login();
        $id = $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('a.png')]), ['Accept' => 'application/json'])->json('id');
        $old = Shinobi::find($id)->photo_path;

        $this->post("/api/shinobis/$id", $this->payload([
            '_method' => 'PUT',
            'name' => 'Raka Baru',
            'element_ids' => [$this->water->id],
            'photo' => UploadedFile::fake()->image('b.webp'),
        ]), ['Accept' => 'application/json'])
            ->assertOk()->assertJsonPath('name', 'Raka Baru')->assertJsonCount(1, 'elements');

        $new = Shinobi::find($id)->photo_path;
        $this->assertNotSame($old, $new);
        Storage::disk('public')->assertMissing($old);
        Storage::disk('public')->assertExists($new);
    }

    public function test_ubah_tanpa_foto_tidak_menghapus_foto(): void
    {
        $this->login();
        $id = $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('a.png')]), ['Accept' => 'application/json'])->json('id');

        $this->putJson("/api/shinobis/$id", $this->payload(['name' => 'Raka', 'clan_id' => null]))
            ->assertOk()->assertJsonPath('clan', null);

        Storage::disk('public')->assertExists(Shinobi::find($id)->photo_path);
    }

    public function test_hapus_foto_saja(): void
    {
        $this->login();
        $id = $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('a.png')]), ['Accept' => 'application/json'])->json('id');
        $path = Shinobi::find($id)->photo_path;

        $this->deleteJson("/api/shinobis/$id/photo")->assertOk()->assertJsonPath('photo_url', null);

        Storage::disk('public')->assertMissing($path);
        $this->assertNull(Shinobi::find($id)->photo_path);
    }

    public function test_hapus_shinobi_ikut_menghapus_foto_dan_elemen(): void
    {
        $this->login();
        $id = $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('a.png')]), ['Accept' => 'application/json'])->json('id');
        $path = Shinobi::find($id)->photo_path;

        $this->deleteJson("/api/shinobis/$id")->assertNoContent();

        Storage::disk('public')->assertMissing($path);
        $this->assertDatabaseCount('shinobis', 0);
        $this->assertDatabaseCount('element_shinobi', 0);
    }

    public function test_validasi_pesan_jelas(): void
    {
        $this->login();
        Shinobi::create(['name' => 'Ada', 'village_id' => $this->village->id, 'rank_id' => $this->rank->id]);
        $otherClan = Clan::create(['name' => 'Klan B', 'village_id' => Village::create(['name' => 'Desa B'])->id]);

        $this->postJson('/api/shinobis', ['name' => ''])
            ->assertUnprocessable()
            ->assertJsonPath('errors.name.0', 'Nama wajib diisi.')
            ->assertJsonPath('errors.village_id.0', 'Desa wajib dipilih.')
            ->assertJsonPath('errors.rank_id.0', 'Peringkat wajib dipilih.');

        $this->postJson('/api/shinobis', $this->payload(['name' => 'Ada', 'clan_id' => $otherClan->id, 'element_ids' => [999]]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'name' => 'Nama ini sudah dipakai.',
                'clan_id' => 'Klan harus dari desa yang dipilih.',
                'element_ids.0' => 'Elemen tidak ditemukan.',
            ]);
    }

    public function test_foto_salah_tipe_atau_terlalu_besar_ditolak(): void
    {
        $this->login();

        $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')]), ['Accept' => 'application/json'])
            ->assertUnprocessable()->assertJsonPath('errors.photo.0', 'Foto harus JPG, PNG, atau WebP.');

        $this->post('/api/shinobis', $this->payload(['photo' => UploadedFile::fake()->image('big.jpg')->size(3000)]), ['Accept' => 'application/json'])
            ->assertUnprocessable()->assertJsonPath('errors.photo.0', 'Ukuran foto maksimal 2 MB.');

        $this->assertDatabaseCount('shinobis', 0);
    }

    public function test_data_tidak_ada_404(): void
    {
        $this->login();

        $this->deleteJson('/api/shinobis/999')->assertNotFound();
        $this->deleteJson('/api/shinobis/999/photo')->assertNotFound();
    }
}
