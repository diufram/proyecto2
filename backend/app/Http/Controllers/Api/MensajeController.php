<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\NotificaSolicitante;
use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\CrearMensajeRequest;
use App\Http\Resources\MensajeResource;
use App\Http\Responses\Respuesta;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;

class MensajeController extends Controller
{
    use AutorizaTickets, NotificaSolicitante, RegistraBitacora;

    public function crear(
        CrearMensajeRequest $request,
        Ticket $ticket
    ): JsonResponse {
        $usuario = $request->user();

        if (! $this->puedeInteractuar($usuario, $ticket)) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
        }

        if ($ticket->estado === 'cerrado') {
            return Respuesta::fallo('El ticket está cerrado.', 422);
        }

        $emisor = match ($usuario->rol?->nombre) {
            'Técnico' => 'tecnico',
            'Docente' => 'docente',
            'Estudiante' => 'estudiante',
            default => null,
        };

        if (! $emisor) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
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
            "Respuesta en ticket #{$ticket->getKey()}."
        );

        if ($emisor === 'tecnico') {
            $this->notificarSolicitante(
                $ticket,
                'respuesta',
                "El soporte respondió a tu ticket: {$mensaje->contenido}"
            );
        }

        return Respuesta::exito(new MensajeResource($mensaje->load('adjunto')), 201);
    }
}
