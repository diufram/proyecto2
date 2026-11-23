<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\AlcanceTickets;
use App\Http\Controllers\Concerns\AutorizaTickets;
use App\Http\Controllers\Concerns\NotificaSolicitante;
use App\Http\Controllers\Controller;
use App\Http\Requests\AsignarTicketRequest;
use App\Http\Requests\CrearTicketRequest;
use App\Http\Resources\TicketResource;
use App\Http\Responses\Respuesta;
use App\Models\Conversacion;
use App\Models\Ticket;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    use AlcanceTickets, AutorizaTickets, NotificaSolicitante;

    public function listar(Request $request): JsonResponse
    {
        $usuario = $request->user();
        $consulta = Ticket::with(['categoria', 'solicitante', 'tecnico']);
        $consulta = $this->ticketsVisibles($consulta, $usuario);

        return Respuesta::exito(TicketResource::collection(
            $consulta->orderByDesc('fecha_creacion')->orderByDesc('ticket_id')->get()
        ));
    }

    public function ver(Request $request, Ticket $ticket): JsonResponse
    {
        if (! $this->puedeVer($request->user(), $ticket)) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
        }

        return Respuesta::exito(new TicketResource($ticket->load($this->relacionesDetalle())));
    }

    public function crear(CrearTicketRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $conversacion = Conversacion::find($datos['conversacion_id']);

        if (! $conversacion) {
            return Respuesta::fallo('Conversación no encontrada.', 404);
        }

        if (! hash_equals($conversacion->token_hash, hash('sha256', $datos['token']))) {
            return Respuesta::fallo('No autorizado para esta conversación.', 403);
        }

        if ($conversacion->estado !== 'abierta') {
            return Respuesta::fallo('La conversación ya fue escalada o resuelta.', 422);
        }

        if (Ticket::where('conversacion_id', $conversacion->getKey())->exists()) {
            return Respuesta::fallo('La conversación ya tiene un ticket.', 422);
        }

        $ticket = DB::transaction(function () use ($datos, $conversacion, $request) {
            $ticket = Ticket::create([
                'conversacion_id' => $conversacion->getKey(),
                'solicitante_ci' => $request->user()->getKey(),
                'categoria_id' => $datos['categoria_id'],
                'titulo' => $datos['titulo'],
                'descripcion' => $datos['descripcion'],
                'estado' => 'nuevo',
            ]);

            $conversacion->update(['estado' => 'escalada']);

            return $ticket;
        });

        $this->notificarSolicitante(
            $ticket,
            'creado',
            'Tu ticket fue recibido y será atendido por el equipo de soporte.'
        );

        return Respuesta::exito(new TicketResource(
            $ticket->load($this->relacionesDetalle(false))
        ), 201);
    }

    public function asignar(
        AsignarTicketRequest $request,
        Ticket $ticket
    ): JsonResponse {
        if ($ticket->tecnico_ci !== null) {
            return Respuesta::fallo('El ticket ya tiene un técnico asignado.', 422);
        }

        if (in_array($ticket->estado, ['resuelto', 'cerrado'], true)) {
            return Respuesta::fallo('El ticket ya no se puede asignar.', 422);
        }

        $tecnico = Usuario::with('rol')->find($request->validated()['tecnico_ci']);

        if (! $tecnico) {
            return Respuesta::fallo('Técnico no encontrado.', 404);
        }

        if (! $tecnico->activo || $tecnico->rol?->nombre !== 'Técnico') {
            return Respuesta::fallo('El técnico seleccionado no es válido.', 422);
        }

        $ticket->update([
            'tecnico_ci' => $tecnico->getKey(),
            'fecha_asignacion' => now(),
            'estado' => 'asignado',
        ]);

        $this->notificarSolicitante(
            $ticket,
            'asignado',
            "Tu ticket fue asignado al técnico {$tecnico->nombre} {$tecnico->apellido}."
        );

        return Respuesta::exito(new TicketResource($ticket->load($this->relacionesDetalle())));
    }

    public function resolver(Request $request, Ticket $ticket): JsonResponse
    {
        if (! $this->esTecnicoAsignado($request->user(), $ticket)) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
        }

        if (! in_array($ticket->estado, ['asignado', 'en_proceso', 'pendiente'], true)) {
            return Respuesta::fallo('El ticket ya fue resuelto o cerrado.', 422);
        }

        $ticket->update([
            'estado' => 'resuelto',
            'fecha_resuelto' => now(),
        ]);

        $this->notificarSolicitante(
            $ticket,
            'resuelto',
            'Tu ticket fue marcado como resuelto.'
        );

        return Respuesta::exito(new TicketResource($ticket->load($this->relacionesDetalle())));
    }

    public function cerrar(Request $request, Ticket $ticket): JsonResponse
    {
        if (! $this->esTecnicoAsignado($request->user(), $ticket)) {
            return Respuesta::fallo('No tienes permiso sobre este ticket.', 403);
        }

        if ($ticket->estado !== 'resuelto') {
            return Respuesta::fallo('Solo se puede cerrar un ticket resuelto.', 422);
        }

        $ticket->update(['estado' => 'cerrado']);

        return Respuesta::exito(new TicketResource($ticket->load($this->relacionesDetalle())));
    }

    private function relacionesDetalle(bool $incluirMensajes = true): array
    {
        $relaciones = [
            'categoria',
            'solicitante',
            'tecnico',
        ];

        if ($incluirMensajes) {
            $relaciones[] = 'conversacion.mensajes.adjunto';
        }

        return $relaciones;
    }
}
