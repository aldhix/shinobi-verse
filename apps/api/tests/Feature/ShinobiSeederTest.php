<?php

namespace Tests\Feature;

use App\Models\Shinobi;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ShinobiSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_mengisi_shinobi_contoh_lengkap_dan_idempoten(): void
    {
        config(['admin.email' => null]);
        $this->seed(DatabaseSeeder::class);
        $count = Shinobi::count();

        Shinobi::first()->update(['bio' => 'Diubah admin']);
        $this->seed(DatabaseSeeder::class);

        $this->assertGreaterThanOrEqual(5, $count);
        $this->assertSame($count, Shinobi::count());
        $this->assertSame('Diubah admin', Shinobi::first()->bio); // ubahan admin tidak ditimpa
        foreach (Shinobi::with('village', 'rank', 'elements', 'clan')->get() as $s) {
            $this->assertNotNull($s->village, $s->name);
            $this->assertNotNull($s->rank, $s->name);
            $this->assertNotEmpty($s->elements, $s->name);
            $this->assertTrue($s->clan === null || $s->clan->village_id === $s->village_id, $s->name);
        }
    }
}
