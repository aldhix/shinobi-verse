<?php

namespace Database\Seeders;

use App\Models\Clan;
use App\Models\Element;
use App\Models\Rank;
use App\Models\Village;
use Illuminate\Database\Seeder;

/** Data contoh orisinal. Idempoten: aman dijalankan berulang. */
class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        $villages = [
            'Chikurin no Sato' => 'Desa tersembunyi di hutan bambu berkabut.',
            'Akaiwa no Sato' => 'Desa tebing batu merah di kaki gunung berapi.',
            'Shiokaze no Sato' => 'Desa pelabuhan berangin laut di teluk berkarang.',
        ];
        foreach ($villages as $name => $description) {
            Village::updateOrCreate(['name' => $name], ['description' => $description]);
        }

        $clans = [
            'Klan Kurobane' => ['Chikurin no Sato', 'Pemilik mata gagak yang bisa melihat aliran chakra.'],
            'Klan Kageori' => ['Chikurin no Sato', 'Penenun bayangan yang mengikat lawan dari jauh.'],
            'Klan Hinoki' => ['Akaiwa no Sato', 'Pandai besi yang menempa senjata dengan api chakra.'],
            'Klan Yamainu' => ['Akaiwa no Sato', 'Penjinak serigala gunung; tiap anggota punya rekan serigala.'],
            'Klan Aosame' => ['Shiokaze no Sato', 'Petarung laut yang meniru kekuatan hiu biru.'],
            'Klan Shirasagi' => ['Shiokaze no Sato', 'Ninja medis bergaya bangau putih.'],
        ];
        foreach ($clans as $name => [$village, $description]) {
            Clan::updateOrCreate(['name' => $name], [
                'village_id' => Village::where('name', $village)->value('id'),
                'description' => $description,
            ]);
        }

        $ranks = ['Murid Akademi', 'Genin', 'Chūnin', 'Jōnin', 'Osa (Pemimpin Desa)'];
        foreach ($ranks as $i => $name) {
            Rank::updateOrCreate(['level' => $i + 1], ['name' => $name]);
        }

        $elements = [
            'Katon (Api)' => '#E4572E',
            'Suiton (Air)' => '#2E86DE',
            'Fūton (Angin)' => '#7BC67E',
            'Doton (Tanah)' => '#A0703C',
            'Raiton (Petir)' => '#F2C14E',
        ];
        foreach ($elements as $name => $color) {
            Element::updateOrCreate(['name' => $name], ['color' => $color]);
        }
    }
}
