<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['email' => 'admin@shinobi.test', 'password' => 'rahasia123']);
    }

    public function test_login_berhasil_mengembalikan_token_dan_user(): void
    {
        $this->admin();

        $this->postJson('/api/login', ['email' => 'admin@shinobi.test', 'password' => 'rahasia123'])
            ->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']])
            ->assertJsonMissingPath('user.password');
    }

    public function test_password_salah_ditolak_dengan_pesan_umum(): void
    {
        $this->admin();

        $this->postJson('/api/login', ['email' => 'admin@shinobi.test', 'password' => 'salah'])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Email atau password salah.');
    }

    public function test_input_wajib_divalidasi(): void
    {
        $this->postJson('/api/login', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_percobaan_keenam_dalam_semenit_dibatasi(): void
    {
        $this->admin();
        $data = ['email' => 'admin@shinobi.test', 'password' => 'salah'];

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', $data)->assertStatus(422);
        }
        $this->postJson('/api/login', $data)->assertStatus(429);
    }

    public function test_satu_ip_dibatasi_20_percobaan_walau_email_berganti(): void
    {
        for ($i = 0; $i < 20; $i++) {
            $this->postJson('/api/login', ['email' => "u{$i}@shinobi.test", 'password' => 'x'])->assertStatus(422);
        }
        $this->postJson('/api/login', ['email' => 'baru@shinobi.test', 'password' => 'x'])->assertStatus(429);
    }

    public function test_me_butuh_token(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();

        $token = $this->admin()->createToken('web')->plainTextToken;
        $this->withToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('email', 'admin@shinobi.test');
    }

    public function test_dibuka_dari_browser_tanpa_login_tetap_json_401(): void
    {
        $this->get('/api/me', ['Accept' => 'text/html'])
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_logout_menghapus_token(): void
    {
        $token = $this->admin()->createToken('web')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_token_kedaluwarsa_setelah_7_hari(): void
    {
        $token = $this->admin()->createToken('web')->plainTextToken;

        $this->travel(7)->days();
        $this->travel(1)->minutes();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_seeder_membuat_admin_dari_config(): void
    {
        config(['admin.email' => 'boss@shinobi.test', 'admin.password' => 'kuat12345', 'admin.name' => 'Hokage']);

        $this->seed(DatabaseSeeder::class);

        $user = User::where('email', 'boss@shinobi.test')->firstOrFail();
        $this->assertSame('Hokage', $user->name);
        $this->assertTrue(Hash::check('kuat12345', $user->password));
    }

    public function test_seeder_tanpa_config_admin_tidak_membuat_user(): void
    {
        config(['admin.email' => null, 'admin.password' => null]);

        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 0);
    }
}
