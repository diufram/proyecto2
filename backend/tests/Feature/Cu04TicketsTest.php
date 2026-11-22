<?php

namespace Tests\Feature;

use App\Models\Adjunto;
use App\Models\Asignacion;
use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Mensaje;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\User;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Cu04TicketsTest extends TestCase
{
    use RefreshDatabase;

    private User $director;

    private User $tecnico;

    private User $tecnicoDos;

    private User $docente;

    private User $estudiante;

    private Categoria $categoria;

    private Conversacion $conversacion;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');
        Storage::fake('public');

        $this->director = $this->crearUsuario('Director');
        $this->tecnico = $this->crearUsuario('Técnico', 'tecnico@tecnoweb.org.bo');
        $this->tecnicoDos = $this->crearUsuario('Técnico', 'tecnico2@tecnoweb.org.bo');
        $this->docente = $this->crearUsuario('Docente');
        $this->estudiante = $this->crearUsuario('Estudiante');

        $this->categoria = Categoria::create([
            'nombre' => 'Acceso y contraseñas',
            'descripcion' => 'Inicio de sesión y recuperación.',
            'activo' => true,
        ]);

        $this->conversacion = Conversacion::create([
            'token' => 'token-demo',
            'estado' => 'abierta',
        ]);
    }

    private function crearUsuario(string $rol, ?string $correo = null): User
    {
        return User::create([
            'rol_id' => Rol::where('nombre', $rol)->value('id'),
            'nombre' => $rol,
            'apellido' => 'Prueba',
            'correo' => $correo ?? mb_strtolower($rol).'@tecnoweb.org.bo',
            'contrasenia' => 'password',
            'activo' => true,
        ]);
    }

    private function como(User $usuario): static
    {
        $this->flushSession();
        $this->app['auth']->forgetGuards();

        return $this->actingAs($usuario, 'web');
    }

    private function crearTicket(
        ?Conversacion $conversacion = null,
        ?User $solicitante = null,
        string $estado = 'nuevo'
    ): Ticket {
        return Ticket::create([
            'conversacion_id' => ($conversacion ?? $this->conversacion)->id,
            'solicitante_id' => ($solicitante ?? $this->docente)->id,
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
            'estado' => $estado,
        ]);
    }

    private function asignar(Ticket $ticket, ?User $tecnico = null): Asignacion
    {
        if ($ticket->estado === 'nuevo') {
            $ticket->update(['estado' => 'asignado']);
        }

        return $ticket->asignaciones()->create([
            'usuario_id' => ($tecnico ?? $this->tecnico)->id,
            'estado' => 'activa',
        ]);
    }

    private function crearMensaje(Ticket $ticket, string $emisor = 'docente'): Mensaje
    {
        return $ticket->conversacion->mensajes()->create([
            'emisor' => $emisor,
            'contenido' => 'Mensaje de prueba.',
        ]);
    }

    public function test_solicitante_crea_ticket_y_escala_la_conversacion(): void
    {
        $respuesta = $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ]);

        $respuesta->assertCreated()
            ->assertJsonPath('estado', 'nuevo')
            ->assertJsonPath('categoria.nombre', 'Acceso y contraseñas')
            ->assertJsonPath('solicitante.id', $this->docente->id)
            ->assertJsonPath('tecnico', null);

        $this->assertDatabaseHas('ticket', [
            'conversacion_id' => $this->conversacion->id,
            'solicitante_id' => $this->docente->id,
            'estado' => 'nuevo',
        ]);
        $this->assertDatabaseHas('conversacion', [
            'id' => $this->conversacion->id,
            'estado' => 'escalada',
        ]);
    }

    public function test_token_invalido_devuelve_403(): void
    {
        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'otro-token',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertForbidden();
    }

    public function test_conversacion_no_abierta_devuelve_422(): void
    {
        $this->conversacion->update(['estado' => 'resuelta']);

        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertUnprocessable();
    }

    public function test_no_se_crean_dos_tickets_para_la_misma_conversacion(): void
    {
        $this->crearTicket();

        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertUnprocessable();
    }

    public function test_categoria_inactiva_devuelve_422(): void
    {
        $this->categoria->update(['activo' => false]);

        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertUnprocessable()->assertJsonValidationErrors(['categoria_id']);
    }

    public function test_validacion_de_asunto_y_descripcion(): void
    {
        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'abc',
            'descripcion' => 'corta',
        ])->assertUnprocessable()->assertJsonValidationErrors([
            'asunto',
            'descripcion',
        ]);
    }

    public function test_director_no_puede_crear_tickets(): void
    {
        $this->como($this->director)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertForbidden();
    }

    public function test_director_asigna_y_reasigna_tecnico(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnico->id,
            ])
            ->assertOk()
            ->assertJsonPath('estado', 'asignado')
            ->assertJsonPath('tecnico.id', $this->tecnico->id);

        $this->assertDatabaseHas('asignacion', [
            'ticket_id' => $ticket->id,
            'usuario_id' => $this->tecnico->id,
            'estado' => 'activa',
        ]);

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnicoDos->id,
            ])
            ->assertOk()
            ->assertJsonPath('tecnico.id', $this->tecnicoDos->id);

        $this->assertDatabaseHas('asignacion', [
            'ticket_id' => $ticket->id,
            'usuario_id' => $this->tecnico->id,
            'estado' => 'reasignada',
        ]);
        $this->assertDatabaseHas('asignacion', [
            'ticket_id' => $ticket->id,
            'usuario_id' => $this->tecnicoDos->id,
            'estado' => 'activa',
        ]);
    }

    public function test_no_se_asigna_un_ticket_resuelto(): void
    {
        $ticket = $this->crearTicket(estado: 'resuelto');

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnico->id,
            ])
            ->assertUnprocessable();
    }

    public function test_tecnico_invalido_no_se_asigna(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->docente->id,
            ])
            ->assertUnprocessable();

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => 999,
            ])
            ->assertNotFound();
    }

    public function test_solicitante_no_puede_asignar(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->docente)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnico->id,
            ])
            ->assertForbidden();
    }

    public function test_solicitante_responde_y_pasa_a_en_proceso_solo_si_estaba_pendiente(): void
    {
        $ticket = $this->crearTicket(estado: 'pendiente');

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Sigue igual, me rechaza la contraseña.',
            ])
            ->assertCreated()
            ->assertJsonPath('emisor', 'docente');

        $this->assertDatabaseHas('ticket', [
            'id' => $ticket->id,
            'estado' => 'en_proceso',
        ]);

        $ticketDos = $this->crearTicket(
            Conversacion::create(['token' => 'token-dos', 'estado' => 'abierta']),
            estado: 'asignado'
        );

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticketDos->id}/mensajes", [
                'contenido' => 'Una consulta adicional.',
            ])
            ->assertCreated();

        $this->assertDatabaseHas('ticket', [
            'id' => $ticketDos->id,
            'estado' => 'asignado',
        ]);
    }

    public function test_tecnico_asignado_responde_y_pasa_a_pendiente(): void
    {
        $ticket = $this->crearTicket();
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Estamos revisando tu acceso.',
            ])
            ->assertCreated()
            ->assertJsonPath('emisor', 'tecnico');

        $this->assertDatabaseHas('ticket', [
            'id' => $ticket->id,
            'estado' => 'pendiente',
        ]);
    }

    public function test_tecnico_no_asignado_no_puede_responder(): void
    {
        $ticket = $this->crearTicket();
        $this->asignar($ticket);

        $this->como($this->tecnicoDos)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Mensaje de un técnico ajeno.',
            ])
            ->assertForbidden();
    }

    public function test_director_no_puede_responder(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->director)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Mensaje del Director.',
            ])
            ->assertForbidden();
    }

    public function test_no_se_responde_un_ticket_cerrado(): void
    {
        $ticket = $this->crearTicket(estado: 'cerrado');

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Mensaje tardío.',
            ])
            ->assertUnprocessable();
    }

    public function test_contenido_vacio_devuelve_422(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => '   ',
            ])
            ->assertUnprocessable();
    }

    public function test_respuesta_sobre_ticket_resuelto_no_cambia_el_estado(): void
    {
        $ticket = $this->crearTicket(estado: 'resuelto');
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Quedó resuelto, ¿alguna duda?',
            ])
            ->assertCreated();

        $this->assertDatabaseHas('ticket', [
            'id' => $ticket->id,
            'estado' => 'resuelto',
        ]);
    }

    public function test_solicitante_adjunta_una_imagen_a_su_mensaje(): void
    {
        $ticket = $this->crearTicket();
        $mensaje = $this->crearMensaje($ticket);

        $respuesta = $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/adjuntos", [
                'mensaje_id' => $mensaje->id,
                'archivo' => UploadedFile::fake()->image('captura.png'),
            ]);

        $respuesta->assertCreated()
            ->assertJsonPath('mensaje_id', $mensaje->id)
            ->assertJsonPath('nombre_original', 'captura.png');

        $adjunto = Adjunto::firstOrFail();
        $this->assertDatabaseHas('adjunto', [
            'mensaje_id' => $mensaje->id,
            'nombre_original' => 'captura.png',
        ]);
        Storage::disk('public')->assertExists($adjunto->ruta);
    }

    public function test_solo_se_permite_un_adjunto_por_mensaje(): void
    {
        $ticket = $this->crearTicket();
        $mensaje = $this->crearMensaje($ticket);

        $mensaje->adjunto()->create([
            'nombre_original' => 'primera.png',
            'ruta' => 'adjuntos/primera.png',
        ]);

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/adjuntos", [
                'mensaje_id' => $mensaje->id,
                'archivo' => UploadedFile::fake()->image('segunda.png'),
            ])
            ->assertStatus(422);
    }

    public function test_se_rechaza_un_gif(): void
    {
        $ticket = $this->crearTicket();
        $mensaje = $this->crearMensaje($ticket);

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/adjuntos", [
                'mensaje_id' => $mensaje->id,
                'archivo' => UploadedFile::fake()->image('animacion.gif'),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['archivo']);
    }

    public function test_se_rechaza_un_archivo_mayor_a_5_mb(): void
    {
        $ticket = $this->crearTicket();
        $mensaje = $this->crearMensaje($ticket);

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/adjuntos", [
                'mensaje_id' => $mensaje->id,
                'archivo' => UploadedFile::fake()
                    ->image('grande.png')
                    ->size(6000),
            ])
            ->assertStatus(413);
    }

    public function test_no_se_adjunta_a_un_mensaje_de_otro_ticket(): void
    {
        $ticket = $this->crearTicket();
        $otraConversacion = Conversacion::create([
            'token' => 'otro-token',
            'estado' => 'abierta',
        ]);
        $otroTicket = $this->crearTicket($otraConversacion);
        $mensajeAjeno = $this->crearMensaje($otroTicket);

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/adjuntos", [
                'mensaje_id' => $mensajeAjeno->id,
                'archivo' => UploadedFile::fake()->image('captura.png'),
            ])
            ->assertUnprocessable();
    }

    public function test_tecnico_asignado_resuelve_el_ticket(): void
    {
        $ticket = $this->crearTicket();
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->patchJson("/api/tickets/{$ticket->id}/resolver")
            ->assertOk()
            ->assertJsonPath('estado', 'resuelto');

        $this->assertDatabaseHas('ticket', [
            'id' => $ticket->id,
            'estado' => 'resuelto',
        ]);
        $this->assertNotNull($ticket->fresh()->fecha_resuelto);
    }

    public function test_solo_el_tecnico_asignado_resuelve(): void
    {
        $ticket = $this->crearTicket();
        $this->asignar($ticket);

        $this->como($this->tecnicoDos)
            ->patchJson("/api/tickets/{$ticket->id}/resolver")
            ->assertForbidden();

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/resolver")
            ->assertForbidden();
    }

    public function test_no_se_resuelve_un_ticket_cerrado(): void
    {
        $ticket = $this->crearTicket(estado: 'cerrado');
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->patchJson("/api/tickets/{$ticket->id}/resolver")
            ->assertUnprocessable();
    }

    public function test_tecnico_asignado_cierra_un_ticket_resuelto(): void
    {
        $ticket = $this->crearTicket(estado: 'resuelto');
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->patchJson("/api/tickets/{$ticket->id}/cerrar")
            ->assertOk()
            ->assertJsonPath('estado', 'cerrado');

        $this->assertDatabaseHas('ticket', [
            'id' => $ticket->id,
            'estado' => 'cerrado',
        ]);
    }

    public function test_no_se_cierra_un_ticket_no_resuelto(): void
    {
        $ticket = $this->crearTicket();
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->patchJson("/api/tickets/{$ticket->id}/cerrar")
            ->assertUnprocessable();
    }

    public function test_solo_el_tecnico_asignado_cierra(): void
    {
        $ticket = $this->crearTicket(estado: 'resuelto');
        $this->asignar($ticket);

        $this->como($this->tecnicoDos)
            ->patchJson("/api/tickets/{$ticket->id}/cerrar")
            ->assertForbidden();
    }

    public function test_director_ve_todos_los_tickets(): void
    {
        $conversacionDos = Conversacion::create([
            'token' => 'token-dos',
            'estado' => 'abierta',
        ]);
        $this->crearTicket();
        $this->crearTicket($conversacionDos, $this->estudiante);

        $this->como($this->director)
            ->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(2);
    }

    public function test_tecnico_ve_solo_los_tickets_asignados(): void
    {
        $ticketUno = $this->crearTicket();
        $this->asignar($ticketUno);

        $conversacionDos = Conversacion::create([
            'token' => 'token-dos',
            'estado' => 'abierta',
        ]);
        $ticketDos = $this->crearTicket($conversacionDos, $this->estudiante);
        $this->asignar($ticketDos, $this->tecnicoDos);

        $this->como($this->tecnico)
            ->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $ticketUno->id);
    }

    public function test_solicitante_ve_solo_sus_tickets(): void
    {
        $this->crearTicket();
        $conversacionDos = Conversacion::create([
            'token' => 'token-dos',
            'estado' => 'abierta',
        ]);
        $this->crearTicket($conversacionDos, $this->estudiante);

        $this->como($this->docente)
            ->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.solicitante.id', $this->docente->id);
    }

    public function test_detalle_incluye_mensajes_y_adjuntos(): void
    {
        $ticket = $this->crearTicket();
        $mensaje = $this->crearMensaje($ticket);
        $mensaje->adjunto()->create([
            'nombre_original' => 'captura.png',
            'ruta' => 'adjuntos/captura.png',
        ]);

        $this->como($this->docente)
            ->getJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('id', $ticket->id)
            ->assertJsonPath('conversacion.mensajes.0.contenido', 'Mensaje de prueba.')
            ->assertJsonPath('conversacion.mensajes.0.adjunto.nombre_original', 'captura.png');
    }

    public function test_un_usuario_ajeno_no_ve_el_ticket(): void
    {
        $ticket = $this->crearTicket();

        $this->como($this->estudiante)
            ->getJson("/api/tickets/{$ticket->id}")
            ->assertForbidden();

        $this->como($this->tecnicoDos)
            ->getJson("/api/tickets/{$ticket->id}")
            ->assertForbidden();
    }

    public function test_ticket_inexistente_devuelve_404(): void
    {
        $this->como($this->director)
            ->getJson('/api/tickets/999')
            ->assertNotFound();
    }
}
