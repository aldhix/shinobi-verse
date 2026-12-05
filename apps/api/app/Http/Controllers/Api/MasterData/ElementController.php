<?php

namespace App\Http\Controllers\Api\MasterData;

use App\Http\Requests\MasterData\ElementRequest;
use App\Models\Element;

class ElementController extends MasterDataController
{
    protected string $model = Element::class;

    protected string $request = ElementRequest::class;
}
