<?php

namespace Database\Seeders;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\Village;
use Illuminate\Database\Seeder;

/** Shinobi contoh orisinal (tanpa foto). Idempoten; ubahan admin tidak ditimpa. */
class ShinobiSeeder extends Seeder
{
    private const DATA = [
        ['Raka Bayu', 'Desa Kabut Bambu', 'Klan Sayap Gagak', 'Ninja Madya', ['Angin', 'Petir'], 'Tebasan Bulu Gagak', 'Pengintai cepat yang bergerak di antara batang bambu.'],
        ['Sekar Lintang', 'Desa Kabut Bambu', 'Klan Akar Jati', 'Ninja Muda', ['Tanah'], 'Belitan Akar Tua', 'Penjaga hutan yang sabar dan teliti.'],
        ['Damar Geni', 'Desa Batu Senja', 'Klan Palu Bara', 'Ninja Elit', ['Api', 'Tanah'], 'Palu Lahar Senja', 'Pandai besi desa yang menempa senjata dengan apinya sendiri.'],
        ['Kirana Larasati', 'Desa Batu Senja', null, 'Pemimpin Desa', ['Api'], 'Mahkota Bara', 'Pemimpin Desa Batu Senja, tenang namun tegas.'],
        ['Banyu Samudra', 'Desa Ombak Perak', 'Klan Sirip Biru', 'Ninja Madya', ['Air'], 'Pusaran Teluk Perak', 'Penjaga pelabuhan yang membaca arus laut.'],
        ['Nila Wening', 'Desa Ombak Perak', 'Klan Sirip Biru', 'Murid Akademi', ['Air', 'Angin'], 'Kabut Garam', 'Murid akademi paling ingin tahu di desanya.'],
    ];

    public function run(): void
    {
        foreach (self::DATA as [$name, $village, $clan, $rank, $elements, $jutsu, $bio]) {
            $villageId = Village::where('name', $village)->value('id');
            $rankId = Rank::where('name', $rank)->value('id');
            if (! $villageId || ! $rankId) {
                continue; // data master contoh sudah diubah/dihapus admin
            }

            $shinobi = Shinobi::firstOrCreate(['name' => $name], [
                'village_id' => $villageId,
                'clan_id' => $clan ? Clan::where('name', $clan)->where('village_id', $villageId)->value('id') : null,
                'rank_id' => $rankId,
                'signature_jutsu' => $jutsu,
                'bio' => $bio,
            ]);

            if ($shinobi->wasRecentlyCreated) {
                $shinobi->elements()->sync(Element::whereIn('name', $elements)->pluck('id'));
            }
        }
    }
}
