<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FaqResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'faq_id' => $this->getKey(),
            'pregunta' => $this->pregunta,
            'respuesta' => $this->respuesta,
            'activo' => $this->activo,
            'fecha_creacion' => $this->fecha_creacion?->toDateString(),
        ];
    }
}
