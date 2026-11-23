<?php

namespace App\Mail;

use App\Models\Notificacion;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NotificacionTicket extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Notificacion $notificacion,
        public string $enlace,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->asunto());
    }

    public function content(): Content
    {
        $ticket = $this->notificacion->ticket;

        return new Content(
            view: 'mail.notificacion-ticket',
            with: [
                'notificacion' => $this->notificacion,
                'enlace' => $this->enlace,
                'evento' => $this->evento(),
                'estado' => $this->etiquetaEstado($ticket?->estado),
                'ticket' => $ticket?->loadMissing([
                    'categoria',
                    'tecnico',
                    'solicitante',
                ]),
            ],
            text: 'mail.notificacion-ticket-text',
        );
    }

    private function etiquetaEstado(?string $estado): string
    {
        return match ($estado) {
            'nuevo' => 'Nuevo',
            'asignado' => 'Asignado',
            'pendiente' => 'Pendiente',
            'en_proceso' => 'En proceso',
            'resuelto' => 'Resuelto',
            'cerrado' => 'Cerrado',
            default => ucfirst((string) $estado),
        };
    }

    /**
     * Asunto con marca: "Mesa de Ayuda · Ticket #7: Ticket recibido".
     */
    private function asunto(): string
    {
        $titulo = $this->notificacion->titulo;

        if (preg_match('/^\[Ticket #(\d+)\]\s*(.+)$/u', $titulo, $partes)) {
            return "Mesa de Ayuda · Ticket #{$partes[1]}: {$partes[2]}";
        }

        return "Mesa de Ayuda · {$titulo}";
    }

    /**
     * Quita el prefijo "[Ticket #N]" para mostrarlo aparte en el correo.
     */
    private function evento(): string
    {
        $evento = preg_replace(
            '/^\[Ticket #\d+\]\s*/u',
            '',
            $this->notificacion->titulo
        );

        return trim((string) $evento);
    }
}
