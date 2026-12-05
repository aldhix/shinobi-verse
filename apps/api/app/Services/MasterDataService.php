<?php

namespace App\Services;

use App\Exceptions\MasterDataInUseException;
use App\Models\Village;
use Illuminate\Database\Eloquent\Model;

class MasterDataService
{
    /** Model => [label, [relasi => label pemakai]]. Tambah relasi shinobi di F04. */
    private const USAGES = [
        Village::class => ['Desa', ['clans' => 'klan']],
    ];

    /** @throws MasterDataInUseException bila data masih dipakai */
    public function delete(Model $model): void
    {
        [$label, $relations] = self::USAGES[$model::class] ?? ['Data', []];

        foreach ($relations as $relation => $usedBy) {
            $count = $model->{$relation}()->count();
            if ($count > 0) {
                throw new MasterDataInUseException("$label ini masih dipakai $count $usedBy.");
            }
        }

        $model->delete();
    }
}
