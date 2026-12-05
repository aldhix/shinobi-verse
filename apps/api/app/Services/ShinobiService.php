<?php

namespace App\Services;

use App\Models\Shinobi;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Simpan shinobi + elemen + foto. Disk foto dari config('filesystems.shinobi_disk'). */
class ShinobiService
{
    public const RELATIONS = ['village:id,name', 'clan:id,name', 'rank:id,name,level', 'elements:id,name,color'];

    private function disk(): Filesystem
    {
        return Storage::disk(config('filesystems.shinobi_disk'));
    }

    /** Semua shinobi beserta relasinya, urut nama (daftar admin dan Dunia publik). */
    public function all(): Collection
    {
        return Shinobi::with(self::RELATIONS)->orderBy('name')->get();
    }

    public function save(Shinobi $shinobi, array $data, ?UploadedFile $photo): Shinobi
    {
        $oldPhoto = $shinobi->photo_path;
        $newPhoto = $photo?->store('shinobi', ['disk' => config('filesystems.shinobi_disk')]);

        try {
            DB::transaction(function () use ($shinobi, $data, $newPhoto) {
                $shinobi->fill(Arr::except($data, ['element_ids', 'photo']));
                if ($newPhoto) {
                    $shinobi->photo_path = $newPhoto;
                }
                $shinobi->save();
                $shinobi->elements()->sync($data['element_ids'] ?? []);
            });
        } catch (\Throwable $e) {
            $newPhoto && $this->disk()->delete($newPhoto);
            throw $e;
        }

        if ($newPhoto && $oldPhoto) {
            $this->disk()->delete($oldPhoto);
        }

        return $shinobi->load(self::RELATIONS);
    }

    public function deletePhoto(Shinobi $shinobi): Shinobi
    {
        if ($shinobi->photo_path) {
            $this->disk()->delete($shinobi->photo_path);
            $shinobi->update(['photo_path' => null]);
        }

        return $shinobi->load(self::RELATIONS);
    }

    public function delete(Shinobi $shinobi): void
    {
        $path = $shinobi->photo_path;
        $shinobi->delete();
        $path && $this->disk()->delete($path);
    }

    public function photoUrl(Shinobi $shinobi): ?string
    {
        return $shinobi->photo_path ? $this->disk()->url($shinobi->photo_path) : null;
    }
}
