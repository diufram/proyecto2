<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AlcanceTickets;
use App\Http\Controllers\Controller;
use App\Http\Resources\FaqResource;
use App\Http\Resources\TicketResource;
use App\Http\Responses\Respuesta;
use App\Models\Faq;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BusquedaController extends Controller
{
    use AlcanceTickets;

    public function buscar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'q' => ['required', 'string', 'min:3', 'max:100'],
        ]);

        $texto = trim($datos['q']);
        $patron = '%'.$texto.'%';
        $operador = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';
        $usuario = $request->user();

        $tickets = $this->ticketsVisibles(
            Ticket::with(['categoria', 'solicitante', 'tecnico']),
            $usuario
        )
            ->where(function (Builder $consulta) use ($operador, $patron): void {
                $consulta->where('titulo', $operador, $patron)
                    ->orWhere('descripcion', $operador, $patron);
            })
            ->orderByDesc('fecha_creacion')
            ->orderByDesc('ticket_id')
            ->get();

        $faqs = Faq::query();

        if ($usuario->rol?->nombre !== 'Director') {
            $faqs->where('activo', true);
        }

        $faqs = $faqs
            ->where(function (Builder $consulta) use ($operador, $patron): void {
                $consulta->where('pregunta', $operador, $patron)
                    ->orWhere('respuesta', $operador, $patron);
            })
            ->orderBy('faq_id')
            ->get();

        return Respuesta::exito([
            'tickets' => TicketResource::collection($tickets),
            'faqs' => FaqResource::collection($faqs),
        ]);
    }
}
