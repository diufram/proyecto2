<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificacionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'notificacion_id' => $this->getKey(),
            'ticket_id' => $this->ticket_id,
            'titulo' => $this->titulo,
            'contenido' => $this->contenido,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
        ];
    }
}
