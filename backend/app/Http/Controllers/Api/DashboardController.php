<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AlcanceTickets;
use App\Http\Controllers\Concerns\CalculaIndicadores;
use App\Http\Controllers\Controller;
use App\Http\Resources\NotificacionResource;
use App\Http\Resources\TicketResource;
use App\Http\Responses\Respuesta;
use App\Models\Notificacion;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use AlcanceTickets, CalculaIndicadores;

    private const ESTADOS = [
        'nuevo',
        'asignado',
        'pendiente',
        'en_proceso',
        'resuelto',
        'cerrado',
    ];

    public function ver(Request $request): JsonResponse
    {
        $usuario = $request->user();
        $esDirector = $usuario->rol?->nombre === 'Director';

        $tickets = $this->ticketsVisibles(
            Ticket::with(['categoria', 'solicitante', 'tecnico']),
            $usuario
        )
            ->orderByDesc('fecha_creacion')
            ->orderByDesc('ticket_id')
            ->get();

        $porEstado = array_fill_keys(self::ESTADOS, 0);

        foreach ($tickets as $ticket) {
            if (array_key_exists($ticket->estado, $porEstado)) {
                $porEstado[$ticket->estado]++;
            }
        }

        $abiertos = array_sum([
            $porEstado['nuevo'],
            $porEstado['asignado'],
            $porEstado['pendiente'],
            $porEstado['en_proceso'],
        ]);

        $sinAsignar = $tickets->filter(
            fn (Ticket $ticket): bool => $ticket->tecnico_ci === null
                && in_array($ticket->estado, ['nuevo', 'pendiente', 'en_proceso'], true)
        )->count();

        $datos = [
            'total' => $tickets->count(),
            'abiertos' => $abiertos,
            'sin_asignar' => $sinAsignar,
            'por_estado' => $porEstado,
            'ultimos_tickets' => TicketResource::collection($tickets->take(5)),
        ];

        if ($esDirector) {
            $todos = Ticket::with('conversacion')->get();

            $datos['indicadores'] = [
                'frt' => $this->datosFrt($todos),
                'mttr' => $this->datosMttr($todos),
            ];

            $datos['notificaciones'] = NotificacionResource::collection(
                Notificacion::orderByDesc('fecha_creacion')
                    ->orderByDesc('notificacion_id')
                    ->limit(5)
                    ->get()
            );
        }

        return Respuesta::exito($datos);
    }
}
