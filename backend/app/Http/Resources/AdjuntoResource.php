<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdjuntoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'mensaje_id' => $this->mensaje_id,
            'nombre_original' => $this->nombre_original,
            'ruta' => $this->ruta,
        ];
    }
}
