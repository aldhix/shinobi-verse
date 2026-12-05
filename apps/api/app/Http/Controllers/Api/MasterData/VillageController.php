<?php

namespace App\Http\Controllers\Api\MasterData;

use App\Http\Requests\MasterData\VillageRequest;
use App\Models\Village;

class VillageController extends MasterDataController
{
    protected string $model = Village::class;

    protected string $request = VillageRequest::class;
}
