<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Bitacora;
use App\Models\User;
use Illuminate\Http\Request;

trait RegistraBitacora
{
    protected function registrarBitacora(
        Request $request,
        ?User $usuario,
        string $accion,
        string $resultado = 'exito',
        ?string $detalle = null,
    ): void {
        Bitacora::create([
            'usuario_id' => $usuario?->id,
            'correo' => $usuario?->correo ?? $request->input('correo'),
            'accion' => $accion,
            'recurso' => $request->path(),
            'ip' => $request->ip(),
            'resultado' => $resultado,
            'detalle' => $detalle,
        ]);
    }
}
