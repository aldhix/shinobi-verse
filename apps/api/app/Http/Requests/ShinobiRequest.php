<?php

namespace App\Http\Requests;

use App\Http\Requests\MasterData\MasterDataRequest;
use Illuminate\Validation\Rule;

/** Form shinobi: aturan nama dipakai bersama data master. */
class ShinobiRequest extends MasterDataRequest
{
    protected function table(): string
    {
        return 'shinobis';
    }

    protected function extraRules(): array
    {
        return [
            'village_id' => ['required', 'integer', 'exists:villages,id'],
            'clan_id' => [
                'nullable', 'integer',
                Rule::exists('clans', 'id')->where('village_id', (int) $this->input('village_id')),
            ],
            'rank_id' => ['required', 'integer', 'exists:ranks,id'],
            'element_ids' => ['nullable', 'array'],
            'element_ids.*' => ['integer', 'distinct', 'exists:elements,id'],
            'signature_jutsu' => ['nullable', 'string', 'max:150'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'photo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            ...parent::messages(),
            'village_id.required' => 'Desa wajib dipilih.',
            'village_id.*' => 'Desa tidak ditemukan.',
            'clan_id.*' => 'Klan harus dari desa yang dipilih.',
            'rank_id.required' => 'Peringkat wajib dipilih.',
            'rank_id.*' => 'Peringkat tidak ditemukan.',
            'element_ids.*' => 'Elemen tidak valid.',
            'element_ids.*.*' => 'Elemen tidak ditemukan.',
            'signature_jutsu.max' => 'Jurus andalan maksimal 150 karakter.',
            'bio.max' => 'Bio maksimal 1000 karakter.',
            'photo.max' => 'Ukuran foto maksimal 2 MB.',
            'photo.*' => 'Foto harus JPG, PNG, atau WebP.',
        ];
    }
}
