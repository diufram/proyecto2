<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAdjuntoRequest;
use App\Http\Resources\AdjuntoResource;
use App\Models\Mensaje;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdjuntoController extends Controller
{
    use AutorizaTickets, RegistraBitacora;

    public function store(
        StoreAdjuntoRequest $request,
        Ticket $ticket
    ): JsonResponse {
        if (! $this->puedeInteractuar($request->user(), $ticket)) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        if ($ticket->estado === 'cerrado') {
            return response()->json([
                'message' => 'El ticket está cerrado.',
            ], 422);
        }

        $datos = $request->validated();
        $mensaje = Mensaje::find($datos['mensaje_id']);

        if (! $mensaje) {
            return response()->json([
                'message' => 'Mensaje no encontrado.',
            ], 404);
        }

        if ($mensaje->conversacion_id !== $ticket->conversacion_id) {
            return response()->json([
                'message' => 'El mensaje no pertenece al ticket.',
            ], 422);
        }

        if ($mensaje->adjunto()->exists()) {
            return response()->json([
                'message' => 'El mensaje ya tiene un archivo adjunto.',
            ], 422);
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
            "Adjunto {$adjunto->nombre_original} en ticket #{$ticket->id}."
        );

        return (new AdjuntoResource($adjunto))
            ->response()
            ->setStatusCode(201);
    }
}
