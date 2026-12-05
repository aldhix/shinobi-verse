<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ShinobiRequest;
use App\Http\Resources\ShinobiResource;
use App\Models\Shinobi;
use App\Services\ShinobiService;

class ShinobiController extends Controller
{
    public function __construct(private ShinobiService $service) {}

    public function index()
    {
        return ShinobiResource::collection(
            Shinobi::with(ShinobiService::RELATIONS)->orderBy('name')->get()
        );
    }

    public function show(Shinobi $shinobi)
    {
        return new ShinobiResource($shinobi->load(ShinobiService::RELATIONS));
    }

    public function store(ShinobiRequest $request)
    {
        $shinobi = $this->service->save(new Shinobi, $request->validated(), $request->file('photo'));

        return (new ShinobiResource($shinobi))->response()->setStatusCode(201);
    }

    public function update(ShinobiRequest $request, Shinobi $shinobi)
    {
        return new ShinobiResource($this->service->save($shinobi, $request->validated(), $request->file('photo')));
    }

    public function destroyPhoto(Shinobi $shinobi)
    {
        return new ShinobiResource($this->service->deletePhoto($shinobi));
    }

    public function destroy(Shinobi $shinobi)
    {
        $this->service->delete($shinobi);

        return response()->noContent();
    }
}
