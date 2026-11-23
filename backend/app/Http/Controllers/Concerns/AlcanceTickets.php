<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Usuario;
use Illuminate\Database\Eloquent\Builder;

trait AlcanceTickets
{
    /**
     * Limita la consulta a los tickets que el usuario puede ver.
     */
    protected function ticketsVisibles(Builder $consulta, Usuario $usuario): Builder
    {
        $rol = $usuario->rol?->nombre;

        if ($rol === 'Técnico') {
            return $consulta->where('tecnico_ci', $usuario->getKey());
        }

        if ($rol !== 'Director') {
            return $consulta->where('solicitante_ci', $usuario->getKey());
        }

        return $consulta;
    }
}
