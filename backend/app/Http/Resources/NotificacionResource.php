<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificacionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_id' => $this->ticket_id,
            'asunto' => $this->asunto,
            'cuerpo' => $this->cuerpo,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
        ];
    }
}
