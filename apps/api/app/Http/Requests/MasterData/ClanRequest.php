<?php

namespace App\Http\Requests\MasterData;

class ClanRequest extends MasterDataRequest
{
    protected function table(): string
    {
        return 'clans';
    }

    protected function extraRules(): array
    {
        return [
            'village_id' => ['required', 'integer', 'exists:villages,id'],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            ...parent::messages(),
            'village_id.required' => 'Desa wajib dipilih.',
            'village_id.integer' => 'Desa tidak ditemukan.',
            'village_id.exists' => 'Desa tidak ditemukan.',
        ];
    }
}
