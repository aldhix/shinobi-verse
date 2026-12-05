<?php

namespace App\Http\Requests\MasterData;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Unique;

/** Dasar form data master: aturan nama + pesan Bahasa Indonesia. */
abstract class MasterDataRequest extends FormRequest
{
    abstract protected function table(): string;

    /** Aturan kolom selain nama. */
    abstract protected function extraRules(): array;

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', $this->unique('name')],
            ...$this->extraRules(),
        ];
    }

    protected function unique(string $column): Unique
    {
        $id = collect($this->route()?->parameters() ?? [])->first();

        return Rule::unique($this->table(), $column)->ignore($id);
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi.',
            'name.max' => 'Nama maksimal 100 karakter.',
            'name.unique' => 'Nama ini sudah dipakai.',
            'description.max' => 'Deskripsi maksimal 1000 karakter.',
            '*.string' => 'Isian harus berupa teks.',
        ];
    }
}
