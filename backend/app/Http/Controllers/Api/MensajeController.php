<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\NotificaSolicitante;
use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMensajeRequest;
use App\Http\Resources\MensajeResource;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MensajeController extends Controller
{
    use AutorizaTickets, NotificaSolicitante, RegistraBitacora;

    public function store(
        StoreMensajeRequest $request,
        Ticket $ticket
    ): JsonResponse {
        $usuario = $request->user();

        if (! $this->puedeInteractuar($usuario, $ticket)) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        if ($ticket->estado === 'cerrado') {
            return response()->json([
                'message' => 'El ticket está cerrado.',
            ], 422);
        }

        $emisor = match ($usuario->rol?->nombre) {
            'Técnico' => 'tecnico',
            'Docente' => 'docente',
            'Estudiante' => 'estudiante',
            default => null,
        };

        if (! $emisor) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        $mensaje = $ticket->conversacion->mensajes()->create([
            'emisor' => $emisor,
            'contenido' => $request->validated()['contenido'],
        ]);

        if ($ticket->estado !== 'resuelto') {
            if ($emisor === 'tecnico') {
                $ticket->update(['estado' => 'pendiente']);
            } elseif ($ticket->estado === 'pendiente') {
                $ticket->update(['estado' => 'en_proceso']);
            }
        }

        $this->registrarBitacora(
            $request,
            $usuario,
            'responder',
            'exito',
            "Respuesta en ticket #{$ticket->id}."
        );

        if ($emisor === 'tecnico') {
            $this->notificarSolicitante(
                $ticket,
                'respuesta',
                "El soporte respondió a tu ticket: {$mensaje->contenido}"
            );
        }

        return (new MensajeResource($mensaje->load('adjunto')))
            ->response()
            ->setStatusCode(201);
    }
}
