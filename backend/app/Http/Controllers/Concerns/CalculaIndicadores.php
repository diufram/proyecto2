<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Database\Eloquent\Collection;

trait CalculaIndicadores
{
    /**
     * @return array{promedio_horas: float, tickets_medidos: int, tickets_sin_respuesta: int, tickets_total: int}
     */
    protected function datosFrt(Collection $tickets): array
    {
        $total = $tickets->count();
        $medidos = 0;
        $sumaHoras = 0.0;

        foreach ($tickets as $ticket) {
            $primerMensaje = $ticket->conversacion?->mensajes()
                ->where('emisor', 'tecnico')
                ->orderBy('mensaje_id')
                ->first();

            if (! $ticket->fecha_creacion || ! $primerMensaje?->fecha_creacion) {
                continue;
            }

            $sumaHoras += $ticket->fecha_creacion
                ->diffInSeconds($primerMensaje->fecha_creacion) / 3600;
            $medidos++;
        }

        return [
            'promedio_horas' => $medidos > 0
                ? round($sumaHoras / $medidos, 2)
                : 0.0,
            'tickets_medidos' => $medidos,
            'tickets_sin_respuesta' => $total - $medidos,
            'tickets_total' => $total,
        ];
    }

    /**
     * @return array{promedio_horas: float, tickets_medidos: int, tickets_sin_resolver: int, tickets_total: int}
     */
    protected function datosMttr(Collection $tickets): array
    {
        $total = $tickets->count();
        $medidos = 0;
        $sumaHoras = 0.0;

        foreach ($tickets as $ticket) {
            if (! $ticket->fecha_creacion || ! $ticket->fecha_resuelto) {
                continue;
            }

            $sumaHoras += $ticket->fecha_creacion
                ->diffInSeconds($ticket->fecha_resuelto) / 3600;
            $medidos++;
        }

        return [
            'promedio_horas' => $medidos > 0
                ? round($sumaHoras / $medidos, 2)
                : 0.0,
            'tickets_medidos' => $medidos,
            'tickets_sin_resolver' => $total - $medidos,
            'tickets_total' => $total,
        ];
    }
}
