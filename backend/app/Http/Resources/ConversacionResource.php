<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConversacionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'conversacion_id' => $this->getKey(),
            'estado' => $this->estado,
            'faq_id' => $this->faq_id,
            'faq' => $this->whenLoaded(
                'faq',
                fn () => $this->faq
                    ? [
                        'faq_id' => $this->faq->getKey(),
                        'pregunta' => $this->faq->pregunta,
                    ]
                    : null
            ),
            'ticket_id' => $this->ticket?->getKey(),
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
