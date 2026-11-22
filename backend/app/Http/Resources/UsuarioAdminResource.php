<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UsuarioAdminResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'apellido' => $this->apellido,
            'correo' => $this->correo,
            'rol' => [
                'id' => $this->rol->id,
                'nombre' => $this->rol->nombre,
            ],
            'activo' => $this->activo,
            'fecha_creacion' => $this->fecha_creacion?->toDateString(),
        ];
    }
}
