<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ConfiguracionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'configuracion_id' => $this->getKey(),
            'tema' => $this->tema,
            'modo' => $this->modo,
            'contraste' => $this->contraste,
            'tamano_fuente' => $this->tamano_fuente,
            'fecha_actualizacion' => $this->fecha_actualizacion?->toIso8601String(),
        ];
    }
}
