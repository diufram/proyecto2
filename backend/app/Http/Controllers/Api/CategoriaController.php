<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\ActualizarCategoriaRequest;
use App\Http\Requests\CrearCategoriaRequest;
use App\Http\Resources\CategoriaResource;
use App\Http\Responses\Respuesta;
use App\Models\Categoria;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    use RegistraBitacora;

    public function listar(Request $request): JsonResponse
    {
        $consulta = Categoria::query();

        if ($request->user()->rol?->nombre !== 'Director') {
            $consulta->where('activo', true);
        }

        return Respuesta::exito(CategoriaResource::collection(
            $consulta->orderBy('nombre')->get()
        ));
    }

    public function crear(CrearCategoriaRequest $request): JsonResponse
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

        return Respuesta::exito(new CategoriaResource($categoria), 201);
    }

    public function actualizar(
        ActualizarCategoriaRequest $request,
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

        return Respuesta::exito(new CategoriaResource($categoria));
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

        return Respuesta::exito(new CategoriaResource($categoria));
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

        return Respuesta::exito(new CategoriaResource($categoria));
    }
}
