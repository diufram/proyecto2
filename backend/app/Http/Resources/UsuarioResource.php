<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UsuarioResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'ci' => $this->getKey(),
            'nombre' => $this->nombre,
            'apellido' => $this->apellido,
            'correo' => $this->correo,
            'rol' => [
                'rol_id' => $this->rol->getKey(),
                'nombre' => $this->rol->nombre,
                'descripcion' => $this->rol->descripcion,
            ],
            'activo' => $this->activo,
            'fecha_creacion' => $this->fecha_creacion?->toDateString(),
        ];
    }
}
