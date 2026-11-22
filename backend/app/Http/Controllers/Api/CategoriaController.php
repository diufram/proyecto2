<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoriaRequest;
use App\Http\Requests\UpdateCategoriaRequest;
use App\Http\Resources\CategoriaResource;
use App\Models\Categoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoriaController extends Controller
{
    use RegistraBitacora;

    public function index(Request $request): AnonymousResourceCollection
    {
        $consulta = Categoria::query();

        if ($request->user()->rol?->nombre !== 'Director') {
            $consulta->where('activo', true);
        }

        return CategoriaResource::collection(
            $consulta->orderBy('nombre')->get()
        );
    }

    public function store(StoreCategoriaRequest $request): JsonResponse
    {
        $categoria = Categoria::create([
            ...$request->validated(),
            'activo' => true,
        ]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'crear',
            'exito',
            "Categoría registrada: {$categoria->nombre}."
        );

        return (new CategoriaResource($categoria))->response()->setStatusCode(201);
    }

    public function update(
        UpdateCategoriaRequest $request,
        Categoria $categoria
    ): JsonResponse {
        $categoria->update($request->validated());

        $this->registrarBitacora(
            $request,
            $request->user(),
            'editar',
            'exito',
            "Categoría actualizada: {$categoria->nombre}."
        );

        return (new CategoriaResource($categoria))->response();
    }

    public function desactivar(
        Request $request,
        Categoria $categoria
    ): JsonResponse {
        $categoria->update(['activo' => false]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'desactivar',
            'exito',
            "Categoría desactivada: {$categoria->nombre}."
        );

        return (new CategoriaResource($categoria))->response();
    }

    public function reactivar(
        Request $request,
        Categoria $categoria
    ): JsonResponse {
        $categoria->update(['activo' => true]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'reactivar',
            'exito',
            "Categoría reactivada: {$categoria->nombre}."
        );

        return (new CategoriaResource($categoria))->response();
    }
}
