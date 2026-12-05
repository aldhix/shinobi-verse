<?php

namespace App\Http\Requests\MasterData;

class RankRequest extends MasterDataRequest
{
    protected function table(): string
    {
        return 'ranks';
    }

    protected function extraRules(): array
    {
        return ['level' => ['required', 'integer', 'between:1,255', $this->unique('level')]];
    }

    public function messages(): array
    {
        return [
            ...parent::messages(),
            'level.required' => 'Tingkat wajib diisi.',
            'level.integer' => 'Tingkat harus angka bulat.',
            'level.between' => 'Tingkat harus antara 1 dan 255.',
            'level.unique' => 'Tingkat ini sudah dipakai.',
        ];
    }
}
