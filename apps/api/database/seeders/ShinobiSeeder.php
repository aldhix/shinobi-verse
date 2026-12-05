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
        ['Hayato Kurobane', 'Chikurin no Sato', 'Klan Kurobane', 'Genin', ['Fūton (Angin)'], 'Fūton: Badai Bulu Gagak', 'Genin berambut jabrik yang bercita-cita menjadi Osa Chikurin.'],
        ['Mio Kageori', 'Chikurin no Sato', 'Klan Kageori', 'Genin', ['Doton (Tanah)'], 'Jahitan Bayangan Senja', 'Satu tim dengan Hayato; tenang, cerdik, ahli strategi.'],
        ['Daichi Morita', 'Chikurin no Sato', null, 'Genin', ['Raiton (Petir)'], 'Raiton: Kilat Ranting Bambu', 'Anggota ketiga tim Hayato; lahir dari keluarga biasa, pekerja keras.'],
        ['Tsukasa Mukai', 'Chikurin no Sato', null, 'Jōnin', ['Raiton (Petir)', 'Fūton (Angin)'], 'Raiton: Taring Petir Sunyi', 'Guru tim Hayato; selalu memakai masker kain hitam dan jarang terlihat serius.'],
        ['Genryū Kageori', 'Chikurin no Sato', 'Klan Kageori', 'Osa (Pemimpin Desa)', ['Doton (Tanah)', 'Katon (Api)'], 'Doton: Gerbang Seribu Akar', 'Osa Chikurin no Sato yang bijak dan gemar bermain shogi.'],
        ['Tetsuo Hinoki', 'Akaiwa no Sato', 'Klan Hinoki', 'Osa (Pemimpin Desa)', ['Katon (Api)', 'Doton (Tanah)'], 'Katon: Palu Lahar Merah', 'Osa Akaiwa no Sato sekaligus pandai besi terbaik desa.'],
        ['Kenta Yamainu', 'Akaiwa no Sato', 'Klan Yamainu', 'Chūnin', ['Doton (Tanah)'], 'Taring Kembar Serigala Merah', 'Bertarung bersama serigala gunungnya, Benimaru.'],
        ['Akane Hinoki', 'Akaiwa no Sato', 'Klan Hinoki', 'Murid Akademi', ['Katon (Api)'], 'Katon: Percik Bunga Api', 'Murid akademi yang tak sabar menempa pedang pertamanya.'],
        ['Nagisa Aosame', 'Shiokaze no Sato', 'Klan Aosame', 'Jōnin', ['Suiton (Air)'], 'Suiton: Rahang Hiu Biru', 'Penjaga teluk yang ditakuti para bajak laut.'],
        ['Kaito Aosame', 'Shiokaze no Sato', 'Klan Aosame', 'Genin', ['Suiton (Air)', 'Raiton (Petir)'], 'Suiton: Tombak Ombak Petir', 'Adik Nagisa yang ingin melampaui kakaknya.'],
        ['Hikari Shirasagi', 'Shiokaze no Sato', 'Klan Shirasagi', 'Chūnin', ['Suiton (Air)', 'Fūton (Angin)'], 'Sayap Bangau Penyembuh', 'Ninja medis yang menyembuhkan dengan chakra air dan angin.'],
        ['Kotone Shirasagi', 'Shiokaze no Sato', 'Klan Shirasagi', 'Osa (Pemimpin Desa)', ['Suiton (Air)'], 'Suiton: Kabut Garam Seribu Bangau', 'Osa Shiokaze no Sato, ninja medis paling dihormati di pesisir.'],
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
