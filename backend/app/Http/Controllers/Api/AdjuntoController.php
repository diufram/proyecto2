<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\CrearAdjuntoRequest;
use App\Http\Resources\AdjuntoResource;
use App\Http\Responses\Respuesta;
use App\Models\Mensaje;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;

class AdjuntoController extends Controller
{
    use AutorizaTickets, RegistraBitacora;

    public function crear(
        CrearAdjuntoRequest $request,
        Ticket $ticket
    ): JsonResponse {
        if (! $this->puedeInteractuar($request->user(), $ticket)) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
        }

        if ($ticket->estado === 'cerrado') {
            return Respuesta::fallo('El ticket está cerrado.', 422);
        }

        $datos = $request->validated();
        $mensaje = Mensaje::find($datos['mensaje_id']);

        if (! $mensaje) {
            return Respuesta::fallo('Mensaje no encontrado.', 404);
        }

        if ($mensaje->conversacion_id !== $ticket->conversacion_id) {
            return Respuesta::fallo('El mensaje no pertenece al ticket.', 422);
        }

        if ($mensaje->adjunto()->exists()) {
            return Respuesta::fallo('El mensaje ya tiene un archivo adjunto.', 422);
        }

        $archivo = $request->file('archivo');
        $ruta = $archivo->store(
            'adjuntos/'.now()->format('Y/m'),
            'public'
        );

        $adjunto = $mensaje->adjunto()->create([
            'nombre_original' => mb_substr($archivo->getClientOriginalName(), 0, 255),
            'ruta' => $ruta,
        ]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'adjuntar',
            'exito',
            "Adjunto {$adjunto->nombre_original} en ticket #{$ticket->getKey()}."
        );

        return Respuesta::exito(new AdjuntoResource($adjunto), 201);
    }
}
