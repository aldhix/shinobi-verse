<?php

namespace App\Http\Controllers\Api\MasterData;

use App\Http\Requests\MasterData\ClanRequest;
use App\Models\Clan;

class ClanController extends MasterDataController
{
    protected string $model = Clan::class;

    protected string $request = ClanRequest::class;

    protected array $with = ['village:id,name'];
}
