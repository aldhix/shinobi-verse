<?php

namespace App\Http\Requests\MasterData;

class VillageRequest extends MasterDataRequest
{
    protected function table(): string
    {
        return 'villages';
    }

    protected function extraRules(): array
    {
        return ['description' => ['nullable', 'string', 'max:1000']];
    }
}
