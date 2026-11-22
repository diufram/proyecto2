<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;

class IndicadorController extends Controller
{
    public function frt(): JsonResponse
    {
        $tickets = Ticket::with([
            'conversacion' => fn ($conversacion) => $conversacion->with([
                'mensajes' => fn ($mensajes) => $mensajes
                    ->where('emisor', 'tecnico')
                    ->orderBy('id'),
            ]),
        ])->get();

        $total = $tickets->count();
        $medidos = 0;
        $sumaHoras = 0.0;

        foreach ($tickets as $ticket) {
            $primerMensaje = $ticket->conversacion?->mensajes->first();

            if (! $ticket->fecha_creacion || ! $primerMensaje?->fecha_creacion) {
                continue;
            }

            $sumaHoras += $ticket->fecha_creacion
                ->diffInSeconds($primerMensaje->fecha_creacion) / 3600;
            $medidos++;
        }

        return response()->json([
            'promedio_horas' => $medidos > 0
                ? round($sumaHoras / $medidos, 2)
                : 0.0,
            'tickets_medidos' => $medidos,
            'tickets_sin_respuesta' => $total - $medidos,
            'tickets_total' => $total,
        ]);
    }

    public function mttr(): JsonResponse
    {
        $total = Ticket::count();
        $resueltos = Ticket::whereNotNull('fecha_resuelto')->get();

        $medidos = 0;
        $sumaHoras = 0.0;

        foreach ($resueltos as $ticket) {
            if (! $ticket->fecha_creacion || ! $ticket->fecha_resuelto) {
                continue;
            }

            $sumaHoras += $ticket->fecha_creacion
                ->diffInSeconds($ticket->fecha_resuelto) / 3600;
            $medidos++;
        }

        return response()->json([
            'promedio_horas' => $medidos > 0
                ? round($sumaHoras / $medidos, 2)
                : 0.0,
            'tickets_medidos' => $medidos,
            'tickets_sin_resolver' => $total - $medidos,
            'tickets_total' => $total,
        ]);
    }
}
