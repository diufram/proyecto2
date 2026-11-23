<?php

namespace App\Http\Controllers\Concerns;

use App\Mail\NotificacionTicket;
use App\Models\Notificacion;
use App\Models\Ticket;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

trait NotificaSolicitante
{
    protected function notificarSolicitante(
        Ticket $ticket,
        string $evento,
        ?string $detalle = null,
    ): void {
        $solicitante = $ticket->solicitante;

        if (! $solicitante || ! $solicitante->activo
            || ! filter_var($solicitante->correo, FILTER_VALIDATE_EMAIL)) {
            return;
        }

        $eventos = [
            'creado' => 'Ticket recibido',
            'asignado' => 'Ticket asignado',
            'respuesta' => 'Nueva respuesta del soporte',
            'resuelto' => 'Ticket resuelto',
        ];

        $nombreEvento = $eventos[$evento] ?? $evento;
        $titulo = "[Ticket #{$ticket->getKey()}] {$nombreEvento}";
        $enlace = rtrim((string) config('app.frontend_url'), '/')
            ."/tickets/{$ticket->getKey()}";

        $notificacion = Notificacion::create([
            'ticket_id' => $ticket->getKey(),
            'titulo' => $titulo,
            'contenido' => $this->cuerpoNotificacion(
                $ticket,
                $detalle,
                $enlace
            ),
        ]);

        try {
            Mail::to($solicitante->correo)
                ->send(new NotificacionTicket($notificacion, $enlace));
        } catch (Throwable $error) {
            Log::error('No se pudo enviar la notificación del ticket.', [
                'ticket_id' => $ticket->getKey(),
                'notificacion_id' => $notificacion->getKey(),
                'error' => $error->getMessage(),
            ]);
        }
    }

    private function cuerpoNotificacion(
        Ticket $ticket,
        ?string $detalle,
        string $enlace,
    ): string {
        $lineas = [
            $detalle ?? "Tu ticket fue actualizado: {$ticket->estado}.",
            '',
            "Ticket: #{$ticket->getKey()}",
            "Título: {$ticket->titulo}",
            "Estado: {$ticket->estado}",
            "Panel: {$enlace}",
            '',
            'Correo informativo, no responder.',
        ];

        return implode("\n", $lineas);
    }
}
