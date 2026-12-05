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
            'Desa Kabut Bambu' => 'Desa tersembunyi di hutan bambu berkabut.',
            'Desa Batu Senja' => 'Desa tebing batu merah di kaki gunung.',
            'Desa Ombak Perak' => 'Desa pelabuhan di teluk berkarang.',
        ];
        foreach ($villages as $name => $description) {
            Village::updateOrCreate(['name' => $name], ['description' => $description]);
        }

        $clans = [
            'Klan Sayap Gagak' => 'Desa Kabut Bambu',
            'Klan Akar Jati' => 'Desa Kabut Bambu',
            'Klan Palu Bara' => 'Desa Batu Senja',
            'Klan Sirip Biru' => 'Desa Ombak Perak',
        ];
        foreach ($clans as $name => $village) {
            Clan::updateOrCreate(
                ['name' => $name],
                ['village_id' => Village::where('name', $village)->value('id')],
            );
        }

        $ranks = ['Murid Akademi', 'Ninja Muda', 'Ninja Madya', 'Ninja Elit', 'Pemimpin Desa'];
        foreach ($ranks as $i => $name) {
            Rank::updateOrCreate(['name' => $name], ['level' => $i + 1]);
        }

        $elements = [
            'Api' => '#E4572E',
            'Air' => '#2E86DE',
            'Angin' => '#7BC67E',
            'Tanah' => '#A0703C',
            'Petir' => '#F2C14E',
        ];
        foreach ($elements as $name => $color) {
            Element::updateOrCreate(['name' => $name], ['color' => $color]);
        }
    }
}
