<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $tecnico = $this->tecnico;

        return [
            'ticket_id' => $this->getKey(),
            'titulo' => $this->titulo,
            'descripcion' => $this->descripcion,
            'estado' => $this->estado,
            'categoria' => [
                'categoria_id' => $this->categoria->getKey(),
                'nombre' => $this->categoria->nombre,
            ],
            'conversacion_id' => $this->conversacion_id,
            'solicitante' => [
                'ci' => $this->solicitante->getKey(),
                'nombre' => $this->solicitante->nombre,
                'apellido' => $this->solicitante->apellido,
                'correo' => $this->solicitante->correo,
            ],
            'tecnico' => $tecnico ? [
                'ci' => $tecnico->getKey(),
                'nombre' => $tecnico->nombre,
                'apellido' => $tecnico->apellido,
            ] : null,
            'fecha_asignacion' => $this->fecha_asignacion?->toIso8601String(),
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
            'fecha_resuelto' => $this->fecha_resuelto?->toIso8601String(),
            'conversacion' => $this->whenLoaded('conversacion', fn () => [
                'conversacion_id' => $this->conversacion->getKey(),
                'estado' => $this->conversacion->estado,
                'mensajes' => MensajeResource::collection(
                    $this->conversacion->mensajes
                ),
            ]),
        ];
    }
}
