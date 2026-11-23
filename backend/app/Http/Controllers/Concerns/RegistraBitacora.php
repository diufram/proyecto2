<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Bitacora;
use App\Models\Usuario;
use Illuminate\Http\Request;

trait RegistraBitacora
{
    protected function registrarBitacora(
        Request $request,
        ?Usuario $usuario,
        string $accion,
        string $resultado = 'exito',
        ?string $detalle = null,
    ): void {
        if ($accion !== 'login' || $usuario === null) {
            return;
        }

        Bitacora::create([
            'usuario_ci' => $usuario->getKey(),
            'accion' => 'login',
            'ip' => $request->ip(),
        ]);
    }
}
