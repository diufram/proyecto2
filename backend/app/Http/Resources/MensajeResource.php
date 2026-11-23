<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MensajeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'mensaje_id' => $this->getKey(),
            'emisor' => $this->emisor,
            'contenido' => $this->contenido,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
            'adjunto' => $this->whenLoaded(
                'adjunto',
                fn () => $this->adjunto
                    ? new AdjuntoResource($this->adjunto)
                    : null
            ),
        ];
    }
}
