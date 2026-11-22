<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversacionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'estado' => $this->estado,
            'faq_id' => $this->faq_id,
            'faq' => $this->whenLoaded(
                'faq',
                fn () => $this->faq
                    ? [
                        'id' => $this->faq->id,
                        'pregunta' => $this->faq->pregunta,
                    ]
                    : null
            ),
            'ticket_id' => $this->ticket?->id,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
            'primer_mensaje' => $this->whenLoaded(
                'primerMensaje',
                fn () => $this->primerMensaje?->contenido
            ),
            'mensajes' => $this->whenLoaded(
                'mensajes',
                fn () => MensajeResource::collection($this->mensajes)
            ),
        ];
    }
}
