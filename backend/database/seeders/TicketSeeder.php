<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TicketSeeder extends Seeder
{
    /**
     * Tickets de demostración con todos los estados para ver los flujos.
     */
    public function run(): void
    {
        $ahora = now();
        $usuarios = DB::table('usuario')->pluck('ci', 'correo');
        $categorias = DB::table('categoria')->pluck('categoria_id', 'nombre');
        $faq = DB::table('faq')->orderBy('faq_id')->first();

        $conversaciones = [];
        for ($i = 20; $i <= 27; $i++) {
            $conversaciones[$i] = [
                'conversacion_id' => $i,
                'token_hash' => hash('sha256', "demo-{$i}"),
                'estado' => 'escalada',
                'faq_id' => $faq?->faq_id,
                'fecha_creacion' => $ahora->copy()->subDays(26 - $i),
                'fecha_actualizacion' => $ahora->copy()->subDays(26 - $i),
            ];
        }

        foreach ($conversaciones as $conversacion) {
            DB::table('conversacion')->insertOrIgnore($conversacion);
        }

        $tickets = [
            [
                'ticket_id' => 1,
                'conversacion_id' => 20,
                'solicitante' => 'diufram007@gmail.com',
                'tecnico' => null,
                'categoria' => 'Acceso y contraseñas',
                'titulo' => 'No puedo entrar a Moodle',
                'descripcion' => 'Desde ayer el sistema rechaza mi contraseña al iniciar sesión.',
                'estado' => 'nuevo',
                'creado' => 1,
                'resuelto' => null,
            ],
            [
                'ticket_id' => 2,
                'conversacion_id' => 21,
                'solicitante' => 'docente@tecnoweb.org.bo',
                'tecnico' => 'tecnico@tecnoweb.org.bo',
                'categoria' => 'Moodle',
                'titulo' => 'Error al subir una tarea',
                'descripcion' => 'La plataforma muestra un error al adjuntar el archivo de la tarea.',
                'estado' => 'asignado',
                'creado' => 3,
                'resuelto' => null,
            ],
            [
                'ticket_id' => 3,
                'conversacion_id' => 22,
                'solicitante' => 'diufram007@gmail.com',
                'tecnico' => 'tecnico@tecnoweb.org.bo',
                'categoria' => 'Correo institucional',
                'titulo' => 'Correo sin espacio disponible',
                'descripcion' => 'No puedo recibir mensajes porque mi buzón está lleno.',
                'estado' => 'pendiente',
                'creado' => 5,
                'resuelto' => null,
            ],
            [
                'ticket_id' => 4,
                'conversacion_id' => 23,
                'solicitante' => 'docente@tecnoweb.org.bo',
                'tecnico' => 'tecnico2@tecnoweb.org.bo',
                'categoria' => 'Red y conectividad',
                'titulo' => 'WiFi lento en el laboratorio',
                'descripcion' => 'La conexión se corta constantemente durante las clases.',
                'estado' => 'en_proceso',
                'creado' => 8,
                'resuelto' => null,
            ],
            [
                'ticket_id' => 5,
                'conversacion_id' => 24,
                'solicitante' => 'diufram007@gmail.com',
                'tecnico' => 'tecnico@tecnoweb.org.bo',
                'categoria' => 'Equipos y software',
                'titulo' => 'Solicitud de instalación de software',
                'descripcion' => 'Necesito instalar el entorno de desarrollo en el equipo del laboratorio.',
                'estado' => 'resuelto',
                'creado' => 12,
                'resuelto' => 11,
            ],
            [
                'ticket_id' => 6,
                'conversacion_id' => 25,
                'solicitante' => 'docente@tecnoweb.org.bo',
                'tecnico' => 'tecnico@tecnoweb.org.bo',
                'categoria' => 'Otros',
                'titulo' => 'Solicitud de nueva cuenta institucional',
                'descripcion' => 'Requiero una cuenta para el nuevo auxiliar de laboratorio.',
                'estado' => 'cerrado',
                'creado' => 18,
                'resuelto' => 17,
            ],
            [
                'ticket_id' => 7,
                'conversacion_id' => 26,
                'solicitante' => 'diufram007@gmail.com',
                'tecnico' => null,
                'categoria' => 'Moodle',
                'titulo' => 'No puedo ver mis calificaciones',
                'descripcion' => 'Al entrar al curso no aparece la sección de calificaciones.',
                'estado' => 'nuevo',
                'creado' => 2,
                'resuelto' => null,
            ],
            [
                'ticket_id' => 8,
                'conversacion_id' => 27,
                'solicitante' => 'evansbalcazar@uagrm.edu.bo',
                'tecnico' => 'tecnico2@tecnoweb.org.bo',
                'categoria' => 'Correo institucional',
                'titulo' => 'No recibo correos de Moodle',
                'descripcion' => 'Las notificaciones de Moodle no llegan a mi correo institucional.',
                'estado' => 'en_proceso',
                'creado' => 6,
                'resuelto' => null,
            ],
        ];

        foreach ($tickets as $ticket) {
            $creado = $ahora->copy()->subDays($ticket['creado']);

            DB::table('ticket')->insertOrIgnore([
                'ticket_id' => $ticket['ticket_id'],
                'conversacion_id' => $ticket['conversacion_id'],
                'solicitante_ci' => $usuarios[$ticket['solicitante']] ?? $usuarios->first(),
                'tecnico_ci' => $ticket['tecnico'] ? ($usuarios[$ticket['tecnico']] ?? null) : null,
                'categoria_id' => $categorias[$ticket['categoria']] ?? $categorias->first(),
                'titulo' => $ticket['titulo'],
                'descripcion' => $ticket['descripcion'],
                'estado' => $ticket['estado'],
                'fecha_asignacion' => $ticket['tecnico']
                    ? $ahora->copy()->subDays(max($ticket['creado'] - 1, 0))
                    : null,
                'fecha_resuelto' => $ticket['resuelto']
                    ? $ahora->copy()->subDays($ticket['resuelto'])
                    : null,
                'fecha_creacion' => $creado,
                'fecha_actualizacion' => $creado,
            ]);
        }

        $this->sembrarMensajes($ahora);
        $this->sembrarNotificaciones($ahora);
    }

    private function sembrarMensajes($ahora): void
    {
        $mensajes = [
            20 => [
                ['visitante', 'No puedo entrar a Moodle desde ayer.', 1],
                ['bot', 'Ingresa con tu correo institucional y la misma contraseña. Si persiste, abre un ticket.', 1],
            ],
            21 => [
                ['visitante', 'No puedo subir la tarea de Base de Datos.', 3],
                ['bot', 'Verifica el tamaño y el formato del archivo permitido por el curso.', 3],
                ['tecnico', 'Estamos revisando la configuración de la actividad.', 2],
            ],
            22 => [
                ['visitante', 'Mi correo institucional está lleno.', 5],
                ['bot', 'Elimina adjuntos grandes o solicita ampliar la cuota.', 5],
                ['tecnico', 'Ya ampliamos tu cuota de almacenamiento.', 1],
                ['estudiante', 'Gracias, ya puedo recibir correos.', 0],
            ],
            23 => [
                ['visitante', 'El WiFi del laboratorio está muy lento.', 8],
                ['bot', 'Reinicia el adaptador y verifica la señal. Si continúa, abre un ticket.', 8],
                ['tecnico', 'Estamos revisando el punto de acceso del laboratorio.', 2],
            ],
            24 => [
                ['visitante', 'Necesito instalar el entorno de desarrollo.', 12],
                ['bot', 'Solicita el software indicando el equipo y la versión requerida.', 12],
                ['tecnico', 'El software fue instalado y verificado.', 11],
            ],
            25 => [
                ['visitante', 'Necesito una cuenta para un auxiliar.', 18],
                ['bot', 'Indica nombre completo y correo institucional del auxiliar.', 18],
                ['tecnico', 'La cuenta fue creada y comunicada por correo.', 17],
            ],
            26 => [
                ['visitante', 'No puedo ver mis calificaciones en Moodle.', 2],
                ['bot', 'Revisa el menú del curso y la sección Calificaciones. Si no aparece, abre un ticket.', 2],
            ],
            27 => [
                ['visitante', 'No recibo los correos de Moodle.', 6],
                ['bot', 'Verifica la carpeta de spam y tu correo institucional.', 6],
                ['tecnico', 'Estamos revisando la configuración de envío de Moodle.', 3],
            ],
        ];

        foreach ($mensajes as $conversacionId => $lista) {
            if (DB::table('mensaje')->where('conversacion_id', $conversacionId)->exists()) {
                continue;
            }

            foreach ($lista as [$emisor, $contenido, $dias]) {
                DB::table('mensaje')->insert([
                    'conversacion_id' => $conversacionId,
                    'emisor' => $emisor,
                    'contenido' => $contenido,
                    'fecha_creacion' => $ahora->copy()->subDays($dias),
                    'fecha_actualizacion' => $ahora->copy()->subDays($dias),
                ]);
            }
        }
    }

    private function sembrarNotificaciones($ahora): void
    {
        $notificaciones = [
            [1, 'Ticket recibido', 'Tu ticket fue registrado con el número 1.', 1],
            [2, 'Ticket asignado', 'Tu ticket fue asignado a un técnico de soporte.', 2],
            [2, 'Nueva respuesta del soporte', 'El técnico respondió a tu ticket.', 1],
            [3, 'Nueva respuesta del soporte', 'El técnico amplió la cuota de correo.', 1],
            [4, 'Ticket asignado', 'Tu ticket fue asignado a un técnico de soporte.', 6],
            [5, 'Ticket resuelto', 'Tu ticket fue marcado como resuelto.', 11],
            [6, 'Ticket cerrado', 'Tu ticket fue cerrado.', 16],
            [7, 'Ticket recibido', 'Tu ticket fue registrado con el número 7.', 2],
            [8, 'Ticket recibido', 'Tu ticket fue registrado con el número 8.', 6],
        ];

        foreach ($notificaciones as [$ticketId, $titulo, $contenido, $dias]) {
            $tituloCompleto = "[Ticket #{$ticketId}] {$titulo}";

            if (DB::table('notificacion')->where('ticket_id', $ticketId)->where('titulo', $tituloCompleto)->exists()) {
                continue;
            }

            DB::table('notificacion')->insert([
                'ticket_id' => $ticketId,
                'titulo' => $tituloCompleto,
                'contenido' => $contenido,
                'fecha_creacion' => $ahora->copy()->subDays($dias),
                'fecha_actualizacion' => $ahora->copy()->subDays($dias),
            ]);
        }
    }
}
