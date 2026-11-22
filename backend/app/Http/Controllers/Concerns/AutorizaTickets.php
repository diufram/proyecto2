<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Ticket;
use App\Models\User;

trait AutorizaTickets
{
    protected function esTecnicoAsignado(User $usuario, Ticket $ticket): bool
    {
        return $ticket->asignacionActiva()
            ->where('usuario_id', $usuario->id)
            ->exists();
    }

    protected function puedeInteractuar(User $usuario, Ticket $ticket): bool
    {
        return $ticket->solicitante_id === $usuario->id
            || $this->esTecnicoAsignado($usuario, $ticket);
    }

    protected function puedeVer(User $usuario, Ticket $ticket): bool
    {
        return $usuario->rol?->nombre === 'Director'
            || $this->puedeInteractuar($usuario, $ticket);
    }
}
