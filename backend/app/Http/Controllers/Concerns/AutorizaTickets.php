<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Ticket;
use App\Models\Usuario;

trait AutorizaTickets
{
    protected function esTecnicoAsignado(Usuario $usuario, Ticket $ticket): bool
    {
        return $ticket->tecnico_ci === $usuario->getKey();
    }

    protected function puedeInteractuar(Usuario $usuario, Ticket $ticket): bool
    {
        return $ticket->solicitante_ci === $usuario->getKey()
            || $this->esTecnicoAsignado($usuario, $ticket);
    }

    protected function puedeVer(Usuario $usuario, Ticket $ticket): bool
    {
        return $usuario->rol?->nombre === 'Director'
            || $this->puedeInteractuar($usuario, $ticket);
    }
}
