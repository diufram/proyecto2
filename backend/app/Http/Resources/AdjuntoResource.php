<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class AdjuntoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'adjunto_id' => $this->getKey(),
            'mensaje_id' => $this->mensaje_id,
            'nombre_original' => $this->nombre_original,
            'ruta' => $this->ruta,
            'url' => Storage::disk('public')->url($this->ruta),
        ];
    }
}
