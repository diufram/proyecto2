<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\ActualizarFaqRequest;
use App\Http\Requests\CrearFaqRequest;
use App\Http\Resources\FaqResource;
use App\Http\Responses\Respuesta;
use App\Models\Faq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FaqController extends Controller
{
    use RegistraBitacora;

    public function listar(): JsonResponse
    {
        return Respuesta::exito(FaqResource::collection(Faq::orderBy('faq_id')->get()));
    }

    public function crear(CrearFaqRequest $request): JsonResponse
    {
        $faq = Faq::create([
            ...$request->validated(),
            'activo' => true,
        ]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'crear',
            'exito',
            "FAQ registrada: {$faq->pregunta}."
        );

        return Respuesta::exito(new FaqResource($faq), 201);
    }

    public function actualizar(ActualizarFaqRequest $request, Faq $faq): JsonResponse
    {
        $faq->update($request->validated());

        $this->registrarBitacora(
            $request,
            $request->user(),
            'editar',
            'exito',
            "FAQ actualizada: {$faq->pregunta}."
        );

        return Respuesta::exito(new FaqResource($faq));
    }

    public function desactivar(Request $request, Faq $faq): JsonResponse
    {
        $faq->update(['activo' => false]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'desactivar',
            'exito',
            "FAQ desactivada: {$faq->pregunta}."
        );

        return Respuesta::exito(new FaqResource($faq));
    }

    public function reactivar(Request $request, Faq $faq): JsonResponse
    {
        $faq->update(['activo' => true]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'reactivar',
            'exito',
            "FAQ reactivada: {$faq->pregunta}."
        );

        return Respuesta::exito(new FaqResource($faq));
    }
}
