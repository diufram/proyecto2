<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\NotificaSolicitante;
use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\AsignarTicketRequest;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Conversacion;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    use AutorizaTickets, NotificaSolicitante, RegistraBitacora;

    public function index(Request $request): AnonymousResourceCollection
    {
        $usuario = $request->user();
        $consulta = Ticket::with([
            'categoria',
            'solicitante',
            'asignacionActiva.usuario',
        ]);

        if ($usuario->rol?->nombre === 'Técnico') {
            $consulta->whereHas(
                'asignacionActiva',
                fn ($relacion) => $relacion->where('usuario_id', $usuario->id)
            );
        } elseif ($usuario->rol?->nombre !== 'Director') {
            $consulta->where('solicitante_id', $usuario->id);
        }

        return TicketResource::collection(
            $consulta->orderByDesc('fecha_creacion')->orderByDesc('id')->get()
        );
    }

    public function show(Request $request, Ticket $ticket): TicketResource|JsonResponse
    {
        if (! $this->puedeVer($request->user(), $ticket)) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        return new TicketResource($ticket->load($this->relacionesDetalle()));
    }

    public function store(StoreTicketRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $conversacion = Conversacion::find($datos['conversacion_id']);

        if (! $conversacion) {
            return response()->json([
                'message' => 'Conversación no encontrada.',
            ], 404);
        }

        if (! hash_equals($conversacion->token, $datos['token'])) {
            return response()->json([
                'message' => 'No autorizado para esta conversación.',
            ], 403);
        }

        if ($conversacion->estado !== 'abierta') {
            return response()->json([
                'message' => 'La conversación ya fue escalada o resuelta.',
            ], 422);
        }

        if (Ticket::where('conversacion_id', $conversacion->id)->exists()) {
            return response()->json([
                'message' => 'La conversación ya tiene un ticket.',
            ], 422);
        }

        $ticket = DB::transaction(function () use ($datos, $conversacion, $request) {
            $ticket = Ticket::create([
                'conversacion_id' => $conversacion->id,
                'solicitante_id' => $request->user()->id,
                'categoria_id' => $datos['categoria_id'],
                'asunto' => $datos['asunto'],
                'descripcion' => $datos['descripcion'],
                'estado' => 'nuevo',
            ]);

            $conversacion->update(['estado' => 'escalada']);

            return $ticket;
        });

        $this->registrarBitacora(
            $request,
            $request->user(),
            'crear',
            'exito',
            "Ticket creado: #{$ticket->id}."
        );

        $this->notificarSolicitante(
            $ticket,
            'creado',
            'Tu ticket fue recibido y será atendido por el equipo de soporte.'
        );

        return (new TicketResource(
            $ticket->load($this->relacionesDetalle(false))
        ))->response()->setStatusCode(201);
    }

    public function asignar(
        AsignarTicketRequest $request,
        Ticket $ticket
    ): JsonResponse {
        if (in_array($ticket->estado, ['resuelto', 'cerrado'], true)) {
            return response()->json([
                'message' => 'El ticket ya no se puede asignar.',
            ], 422);
        }

        $tecnico = User::with('rol')->find($request->validated()['tecnico_id']);

        if (! $tecnico) {
            return response()->json([
                'message' => 'Técnico no encontrado.',
            ], 404);
        }

        if (! $tecnico->activo || $tecnico->rol?->nombre !== 'Técnico') {
            return response()->json([
                'message' => 'El técnico seleccionado no es válido.',
            ], 422);
        }

        DB::transaction(function () use ($ticket, $tecnico) {
            $ticket->asignaciones()
                ->where('estado', 'activa')
                ->update(['estado' => 'reasignada']);

            $ticket->asignaciones()->create([
                'usuario_id' => $tecnico->id,
                'estado' => 'activa',
            ]);

            $ticket->update(['estado' => 'asignado']);
        });

        $this->registrarBitacora(
            $request,
            $request->user(),
            'asignar',
            'exito',
            "Ticket #{$ticket->id} asignado a {$tecnico->correo}."
        );

        $this->notificarSolicitante(
            $ticket,
            'asignado',
            "Tu ticket fue asignado al técnico {$tecnico->nombre} {$tecnico->apellido}."
        );

        return (new TicketResource($ticket->load($this->relacionesDetalle())))
            ->response();
    }

    public function resolver(Request $request, Ticket $ticket): JsonResponse
    {
        if (! $this->esTecnicoAsignado($request->user(), $ticket)) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        if (! in_array($ticket->estado, ['asignado', 'en_proceso', 'pendiente'], true)) {
            return response()->json([
                'message' => 'El ticket ya fue resuelto o cerrado.',
            ], 422);
        }

        $ticket->update([
            'estado' => 'resuelto',
            'fecha_resuelto' => now(),
        ]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'resolver',
            'exito',
            "Ticket #{$ticket->id} resuelto."
        );

        $this->notificarSolicitante(
            $ticket,
            'resuelto',
            'Tu ticket fue marcado como resuelto.'
        );

        return (new TicketResource($ticket->load($this->relacionesDetalle())))
            ->response();
    }

    public function cerrar(Request $request, Ticket $ticket): JsonResponse
    {
        if (! $this->esTecnicoAsignado($request->user(), $ticket)) {
            return response()->json([
                'message' => 'No tienes permiso sobre este ticket.',
            ], 403);
        }

        if ($ticket->estado !== 'resuelto') {
            return response()->json([
                'message' => 'Solo se puede cerrar un ticket resuelto.',
            ], 422);
        }

        $ticket->update(['estado' => 'cerrado']);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'cerrar',
            'exito',
            "Ticket #{$ticket->id} cerrado."
        );

        return (new TicketResource($ticket->load($this->relacionesDetalle())))
            ->response();
    }

    private function relacionesDetalle(bool $incluirMensajes = true): array
    {
        $relaciones = [
            'categoria',
            'solicitante',
            'asignacionActiva.usuario',
        ];

        if ($incluirMensajes) {
            $relaciones[] = 'conversacion.mensajes.adjunto';
        }

        return $relaciones;
    }
}
