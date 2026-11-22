<?php

namespace Tests\Feature;

use App\Mail\NotificacionTicket;
use App\Models\Asignacion;
use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Notificacion;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\User;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class Cu05NotificacionesTest extends TestCase
{
    use RefreshDatabase;

    private User $director;

    private User $tecnico;

    private User $docente;

    private Categoria $categoria;

    private Conversacion $conversacion;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');

        $this->director = $this->crearUsuario('Director');
        $this->tecnico = $this->crearUsuario('Técnico', 'tecnico@tecnoweb.org.bo');
        $this->docente = $this->crearUsuario('Docente');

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

    private function crearTicket(string $estado = 'nuevo'): Ticket
    {
        return Ticket::create([
            'conversacion_id' => $this->conversacion->id,
            'solicitante_id' => $this->docente->id,
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
            'estado' => $estado,
        ]);
    }

    private function asignar(Ticket $ticket): Asignacion
    {
        return $ticket->asignaciones()->create([
            'usuario_id' => $this->tecnico->id,
            'estado' => 'activa',
        ]);
    }

    public function test_crear_ticket_registra_notificacion_y_envia_correo(): void
    {
        Mail::fake();

        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertCreated();

        $ticket = Ticket::firstOrFail();

        $this->assertDatabaseHas('notificacion', [
            'ticket_id' => $ticket->id,
            'asunto' => "[Ticket #{$ticket->id}] Ticket recibido",
        ]);

        Mail::assertSent(
            NotificacionTicket::class,
            fn (NotificacionTicket $correo) => $correo->hasTo(
                $this->docente->correo
            ) && $correo->notificacion->asunto
                === "[Ticket #{$ticket->id}] Ticket recibido"
        );
        Mail::assertNotSent(
            NotificacionTicket::class,
            fn (NotificacionTicket $correo) => $correo->hasTo(
                $this->tecnico->correo
            )
        );
    }

    public function test_asignar_ticket_notifica_al_solicitante(): void
    {
        Mail::fake();
        $ticket = $this->crearTicket();

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnico->id,
            ])
            ->assertOk();

        $notificacion = Notificacion::firstOrFail();
        $this->assertSame(
            "[Ticket #{$ticket->id}] Ticket asignado",
            $notificacion->asunto
        );
        $this->assertStringContainsString(
            'Técnico Prueba',
            $notificacion->cuerpo
        );

        Mail::assertSent(
            NotificacionTicket::class,
            fn (NotificacionTicket $correo) => $correo->hasTo(
                $this->docente->correo
            )
        );
    }

    public function test_respuesta_del_tecnico_notifica_al_solicitante(): void
    {
        Mail::fake();
        $ticket = $this->crearTicket('asignado');
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Estamos revisando tu acceso.',
            ])
            ->assertCreated();

        $notificacion = Notificacion::firstOrFail();
        $this->assertSame(
            "[Ticket #{$ticket->id}] Nueva respuesta del soporte",
            $notificacion->asunto
        );
        $this->assertStringContainsString(
            'Estamos revisando tu acceso.',
            $notificacion->cuerpo
        );

        Mail::assertSent(
            NotificacionTicket::class,
            fn (NotificacionTicket $correo) => $correo->hasTo(
                $this->docente->correo
            )
        );
    }

    public function test_respuesta_del_solicitante_no_notifica(): void
    {
        Mail::fake();
        $ticket = $this->crearTicket('pendiente');
        $this->asignar($ticket);

        $this->como($this->docente)
            ->postJson("/api/tickets/{$ticket->id}/mensajes", [
                'contenido' => 'Sigue igual, gracias.',
            ])
            ->assertCreated();

        $this->assertDatabaseCount('notificacion', 0);
        Mail::assertNothingSent();
    }

    public function test_resolver_ticket_notifica_al_solicitante(): void
    {
        Mail::fake();
        $ticket = $this->crearTicket('pendiente');
        $this->asignar($ticket);

        $this->como($this->tecnico)
            ->patchJson("/api/tickets/{$ticket->id}/resolver")
            ->assertOk();

        $notificacion = Notificacion::firstOrFail();
        $this->assertSame(
            "[Ticket #{$ticket->id}] Ticket resuelto",
            $notificacion->asunto
        );
        $this->assertStringContainsString(
            "Estado: resuelto",
            $notificacion->cuerpo
        );

        Mail::assertSent(
            NotificacionTicket::class,
            fn (NotificacionTicket $correo) => $correo->hasTo(
                $this->docente->correo
            )
        );
    }

    public function test_fallo_de_envio_registra_log_y_no_revierte_el_ticket(): void
    {
        Log::spy();
        Mail::shouldReceive('to')->andThrow(
            new RuntimeException('Servidor SMTP no disponible.')
        );

        $this->como($this->docente)->postJson('/api/tickets', [
            'conversacion_id' => $this->conversacion->id,
            'token' => 'token-demo',
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
        ])->assertCreated();

        $this->assertDatabaseCount('ticket', 1);
        $this->assertDatabaseCount('notificacion', 1);
        Log::shouldHaveReceived('error');
    }

    public function test_solicitante_inactivo_no_recibe_notificacion(): void
    {
        Mail::fake();
        $ticket = $this->crearTicket();
        $this->docente->update(['activo' => false]);

        $this->como($this->director)
            ->patchJson("/api/tickets/{$ticket->id}/asignar", [
                'tecnico_id' => $this->tecnico->id,
            ])
            ->assertOk();

        $this->assertDatabaseCount('notificacion', 0);
        Mail::assertNothingSent();
    }

    public function test_el_correo_renderiza_asunto_cuerpo_y_enlace(): void
    {
        $ticket = $this->crearTicket();
        $notificacion = Notificacion::create([
            'ticket_id' => $ticket->id,
            'asunto' => "[Ticket #{$ticket->id}] Ticket recibido",
            'cuerpo' => "Tu ticket fue recibido.\n\nTicket: #{$ticket->id}\n\nCorreo informativo, no responder.",
        ]);

        $html = (new NotificacionTicket(
            $notificacion,
            "http://127.0.0.1:5173/tickets/{$ticket->id}"
        ))->render();

        $this->assertStringContainsString($notificacion->asunto, $html);
        $this->assertStringContainsString('Tu ticket fue recibido.', $html);
        $this->assertStringContainsString(
            "http://127.0.0.1:5173/tickets/{$ticket->id}",
            $html
        );
    }

    public function test_director_lista_todas_las_notificaciones(): void
    {
        $ticket = $this->crearTicket();
        Notificacion::create([
            'ticket_id' => $ticket->id,
            'asunto' => "[Ticket #{$ticket->id}] Ticket recibido",
            'cuerpo' => 'Primera notificación.',
        ]);
        Notificacion::create([
            'ticket_id' => $ticket->id,
            'asunto' => "[Ticket #{$ticket->id}] Ticket asignado",
            'cuerpo' => 'Segunda notificación.',
        ]);

        $this->como($this->director)
            ->getJson('/api/notificaciones')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonStructure([
                '*' => ['id', 'ticket_id', 'asunto', 'cuerpo', 'fecha_creacion'],
            ]);
    }

    public function test_solo_el_director_lista_notificaciones(): void
    {
        $this->como($this->docente)
            ->getJson('/api/notificaciones')
            ->assertForbidden();
    }
}
