<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversacionResource;
use App\Http\Responses\Respuesta;
use App\Models\Conversacion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConversacionController extends Controller
{
    public function listar(Request $request): JsonResponse
    {
        $usuario = $request->user();
        $consulta = Conversacion::with(['faq', 'ticket', 'primerMensaje']);

        if ($usuario->rol?->nombre === 'Técnico') {
            $consulta->whereHas(
                'ticket',
                fn ($relacion) => $relacion->where('tecnico_ci', $usuario->getKey())
            );
        }

        return Respuesta::exito(ConversacionResource::collection(
            $consulta->orderByDesc('fecha_creacion')
                ->orderByDesc('conversacion_id')
                ->get()
        ));
    }

    public function ver(
        Request $request,
        int $conversacion
    ): JsonResponse {
        $registro = Conversacion::find($conversacion);

        if (! $registro) {
            return Respuesta::fallo('Conversación no encontrada.', 404);
        }

        $usuario = $request->user();
        $ticket = $registro->ticket;

        $esDirector = $usuario->rol?->nombre === 'Director';
        $esTecnicoAsignado = $usuario->rol?->nombre === 'Técnico'
            && $ticket !== null
            && $ticket->tecnico_ci === $usuario->getKey();

        if (! $esDirector && ! $esTecnicoAsignado) {
            return Respuesta::fallo('No tienes permiso sobre esta conversación.', 403);
        }

        return Respuesta::exito(new ConversacionResource(
            $registro->load(['faq', 'ticket', 'mensajes.adjunto'])
        ));
    }
}
