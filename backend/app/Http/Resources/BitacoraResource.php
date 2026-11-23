<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BitacoraResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $usuario = $this->usuario;

        return [
            'bitacora_id' => $this->getKey(),
            'usuario_ci' => $this->usuario_ci,
            'usuario' => $usuario
                ? trim("{$usuario->nombre} {$usuario->apellido}")
                : null,
            'accion' => $this->accion,
            'ip' => $this->ip,
            'fecha_creacion' => $this->fecha_creacion?->toIso8601String(),
        ];
    }
}
