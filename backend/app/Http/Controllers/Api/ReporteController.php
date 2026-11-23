<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Responses\Respuesta;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReporteController extends Controller
{
    public function reporteTickets(Request $request): JsonResponse
    {
        [$desde, $hasta] = $this->periodo($request);

        $tickets = Ticket::with(['categoria', 'tecnico'])
            ->whereBetween('fecha_creacion', [$desde, $hasta])
            ->get();

        $porEstado = array_fill_keys(
            ['nuevo', 'asignado', 'pendiente', 'en_proceso', 'resuelto', 'cerrado'],
            0
        );

        foreach ($tickets as $ticket) {
            if (array_key_exists($ticket->estado, $porEstado)) {
                $porEstado[$ticket->estado]++;
            }
        }

        $porCategoria = $tickets
            ->groupBy('categoria_id')
            ->map(fn ($grupo) => [
                'categoria' => $grupo->first()->categoria->nombre,
                'total' => $grupo->count(),
            ])
            ->sortBy([
                ['total', 'desc'],
                ['categoria', 'asc'],
            ])
            ->values();

        $porTecnico = $tickets
            ->filter(fn ($ticket) => $ticket->tecnico !== null)
            ->groupBy(fn ($ticket) => $ticket->tecnico_ci)
            ->map(function ($grupo) {
                $usuario = $grupo->first()->tecnico;

                return [
                    'tecnico' => "{$usuario->nombre} {$usuario->apellido}",
                    'total' => $grupo->count(),
                ];
            })
            ->sortBy([
                ['total', 'desc'],
                ['tecnico', 'asc'],
            ])
            ->values();

        return Respuesta::exito([
            'periodo' => [
                'desde' => $desde->toDateString(),
                'hasta' => $hasta->toDateString(),
            ],
            'total' => $tickets->count(),
            'por_estado' => $porEstado,
            'por_categoria' => $porCategoria,
            'por_tecnico' => $porTecnico,
        ]);
    }

    public function reporteBot(Request $request): JsonResponse
    {
        [$desde, $hasta] = $this->periodo($request);

        $consulta = DB::table('conversacion')
            ->whereBetween('fecha_creacion', [$desde, $hasta]);

        $total = (clone $consulta)->count();
        $resueltas = (clone $consulta)->where('estado', 'resuelta')->count();
        $escaladas = (clone $consulta)->where('estado', 'escalada')->count();
        $abiertas = (clone $consulta)->where('estado', 'abierta')->count();

        $faqMasUsadas = DB::table('conversacion')
            ->join('faq', 'faq.faq_id', '=', 'conversacion.faq_id')
            ->whereBetween('conversacion.fecha_creacion', [$desde, $hasta])
            ->select('faq.pregunta as faq', DB::raw('count(*) as total'))
            ->groupBy('faq.faq_id', 'faq.pregunta')
            ->orderByDesc('total')
            ->orderBy('faq.pregunta')
            ->get();

        return Respuesta::exito([
            'periodo' => [
                'desde' => $desde->toDateString(),
                'hasta' => $hasta->toDateString(),
            ],
            'total' => $total,
            'resueltas' => $resueltas,
            'escaladas' => $escaladas,
            'abiertas' => $abiertas,
            'faq_mas_usadas' => $faqMasUsadas,
        ]);
    }

    /**
     * @return array{0: Carbon, 1: Carbon}
     */
    private function periodo(Request $request): array
    {
        $datos = $request->validate([
            'desde' => ['nullable', 'required_with:hasta', 'date_format:Y-m-d'],
            'hasta' => [
                'nullable',
                'required_with:desde',
                'date_format:Y-m-d',
                'after_or_equal:desde',
            ],
        ]);

        if (! empty($datos['desde']) && ! empty($datos['hasta'])) {
            return [
                Carbon::createFromFormat('Y-m-d', $datos['desde'])->startOfDay(),
                Carbon::createFromFormat('Y-m-d', $datos['hasta'])->endOfDay(),
            ];
        }

        return [
            now()->subDays(30)->startOfDay(),
            now()->endOfDay(),
        ];
    }
}
