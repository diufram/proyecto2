<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ConversacionResource;
use App\Models\Conversacion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ConversacionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $usuario = $request->user();
        $consulta = Conversacion::with(['faq', 'ticket', 'primerMensaje']);

        if ($usuario->rol?->nombre === 'Técnico') {
            $consulta->whereHas(
                'ticket.asignacionActiva',
                fn ($relacion) => $relacion->where('usuario_id', $usuario->id)
            );
        }

        return ConversacionResource::collection(
            $consulta->orderByDesc('fecha_creacion')
                ->orderByDesc('id')
                ->get()
        );
    }

    public function show(
        Request $request,
        int $conversacion
    ): ConversacionResource|JsonResponse {
        $registro = Conversacion::find($conversacion);

        if (! $registro) {
            return response()->json([
                'message' => 'Conversación no encontrada.',
            ], 404);
        }

        $usuario = $request->user();
        $ticket = $registro->ticket;

        $esDirector = $usuario->rol?->nombre === 'Director';
        $esTecnicoAsignado = $usuario->rol?->nombre === 'Técnico'
            && $ticket !== null
            && $ticket->asignacionActiva()
                ->where('usuario_id', $usuario->id)
                ->exists();

        if (! $esDirector && ! $esTecnicoAsignado) {
            return response()->json([
                'message' => 'No tienes permiso sobre esta conversación.',
            ], 403);
        }

        return new ConversacionResource(
            $registro->load(['faq', 'ticket', 'mensajes.adjunto'])
        );
    }
}
