<?php

namespace App\Http\Controllers\Api\MasterData;

use App\Http\Controllers\Controller;
use App\Http\Requests\MasterData\MasterDataRequest;
use App\Services\MasterDataService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** CRUD data master bersama; turunan cukup menyebut model, request, dan urutan. */
abstract class MasterDataController extends Controller
{
    /** @var class-string<Model> */
    protected string $model;

    /** @var class-string<MasterDataRequest> */
    protected string $request;

    /** @var list<string> */
    protected array $with = [];

    public function __construct(private MasterDataService $service) {}

    protected function query(): Builder
    {
        return $this->model::query()->with($this->with)->orderBy('name');
    }

    public function index()
    {
        return $this->query()->get();
    }

    public function show(string $id)
    {
        return $this->query()->findOrFail($id);
    }

    public function store()
    {
        $item = $this->model::create($this->validated());

        return response()->json($item->load($this->with), 201);
    }

    public function update(string $id)
    {
        $item = $this->model::findOrFail($id);
        $item->update($this->validated());

        return $item->load($this->with);
    }

    public function destroy(string $id)
    {
        $this->service->delete($this->model::findOrFail($id));

        return response()->noContent();
    }

    private function validated(): array
    {
        return app($this->request)->validated();
    }
}
