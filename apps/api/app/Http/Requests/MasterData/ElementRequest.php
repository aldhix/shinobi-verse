<?php

namespace App\Http\Requests\MasterData;

class ElementRequest extends MasterDataRequest
{
    protected function table(): string
    {
        return 'elements';
    }

    protected function extraRules(): array
    {
        return ['color' => ['required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/']];
    }

    public function messages(): array
    {
        return [
            ...parent::messages(),
            'color.required' => 'Warna wajib diisi.',
            'color.regex' => 'Warna harus kode hex, mis. #2E86DE.',
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('color'))) {
            $this->merge(['color' => strtoupper(trim($this->input('color')))]);
        }
    }
}
