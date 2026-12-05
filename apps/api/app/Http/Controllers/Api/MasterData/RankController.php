<?php

namespace App\Http\Controllers\Api\MasterData;

use App\Http\Requests\MasterData\RankRequest;
use App\Models\Rank;
use Illuminate\Database\Eloquent\Builder;

class RankController extends MasterDataController
{
    protected string $model = Rank::class;

    protected string $request = RankRequest::class;

    protected function query(): Builder
    {
        return Rank::query()->orderBy('level');
    }
}
