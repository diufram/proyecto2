<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $asignacion = $this->asignacionActiva;
        $tecnico = $asignacion?->usuario;

        return [
            'id' => $this->id,
            'asunto' => $this->asunto,
            'descripcion' => $this->descripcion,
            'estado' => $this->estado,
            'categoria' => [
                'id' => $this->categoria->id,
                'nombre' => $this->categoria->nombre,
            ],
            'conversacion_id' => $this->conversacion_id,
            'solicitante' => [
                'id' => $this->solicitante->id,
                'nombre' => $this->solicitante->nombre,
                'apellido' => $this->solicitante->apellido,
                'correo' => $this->solicitante->correo,
            ],
            'tecnico' => $tecnico ? [
                'id' => $tecnico->id,
                'nombre' => $tecnico->nombre,
                'apellido' => $tecnico->apellido,
            ] : null,
            'asignacion' => $asignacion ? [
                'id' => $asignacion->id,
                'usuario_id' => $asignacion->usuario_id,
                'estado' => $asignacion->estado,
            ] : null,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
            'fecha_resuelto' => $this->fecha_resuelto?->toIso8601String(),
            'conversacion' => $this->whenLoaded('conversacion', fn () => [
                'id' => $this->conversacion->id,
                'estado' => $this->conversacion->estado,
                'mensajes' => MensajeResource::collection(
                    $this->conversacion->mensajes
                ),
            ]),
        ];
    }
}
