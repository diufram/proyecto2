<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFaqRequest;
use App\Http\Requests\UpdateFaqRequest;
use App\Http\Resources\FaqResource;
use App\Models\Faq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FaqController extends Controller
{
    use RegistraBitacora;

    public function index(): AnonymousResourceCollection
    {
        return FaqResource::collection(Faq::orderBy('id')->get());
    }

    public function store(StoreFaqRequest $request): JsonResponse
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

        return (new FaqResource($faq))->response()->setStatusCode(201);
    }

    public function update(UpdateFaqRequest $request, Faq $faq): JsonResponse
    {
        $faq->update($request->validated());

        $this->registrarBitacora(
            $request,
            $request->user(),
            'editar',
            'exito',
            "FAQ actualizada: {$faq->pregunta}."
        );

        return (new FaqResource($faq))->response();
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

        return (new FaqResource($faq))->response();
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

        return (new FaqResource($faq))->response();
    }
}
