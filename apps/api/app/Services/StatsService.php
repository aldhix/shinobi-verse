<?php

namespace App\Services;

use App\Models\Clan;
use App\Models\Rank;
use App\Models\Shinobi;
use App\Models\Village;

// Ringkasan untuk dashboard Dunia: total data + jumlah shinobi per peringkat (urut level).
class StatsService
{
    public function summary(): array
    {
        return [
            'totals' => [
                'shinobi' => Shinobi::count(),
                'villages' => Village::count(),
                'clans' => Clan::count(),
            ],
            'ranks' => Rank::query()
                ->withCount('shinobis')
                ->orderBy('level')
                ->orderBy('id')
                ->get()
                ->map(fn (Rank $rank) => [
                    'id' => $rank->id,
                    'name' => $rank->name,
                    'level' => $rank->level,
                    'count' => $rank->shinobis_count,
                ])
                ->all(),
        ];
    }
}
