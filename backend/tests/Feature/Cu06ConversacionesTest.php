<?php

namespace Tests\Feature;

use App\Models\Adjunto;
use App\Models\Asignacion;
use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Mensaje;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\User;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu06ConversacionesTest extends TestCase
{
    use RefreshDatabase;

    private User $director;

    private User $tecnico;

    private User $tecnicoDos;

    private User $docente;

    private Categoria $categoria;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');

        $this->director = $this->crearUsuario('Director');
        $this->tecnico = $this->crearUsuario('Técnico', 'tecnico@tecnoweb.org.bo');
        $this->tecnicoDos = $this->crearUsuario('Técnico', 'tecnico2@tecnoweb.org.bo');
        $this->docente = $this->crearUsuario('Docente');

        $this->categoria = Categoria::create([
            'nombre' => 'Acceso y contraseñas',
            'descripcion' => 'Inicio de sesión y recuperación.',
            'activo' => true,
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

    private function crearConversacion(
        string $estado = 'abierta',
        ?Faq $faq = null,
    ): Conversacion {
        static $numero = 0;
        $numero++;

        return Conversacion::create([
            'token' => "token-{$numero}",
            'faq_id' => $faq?->id,
            'estado' => $estado,
        ]);
    }

    private function crearTicket(
        Conversacion $conversacion,
        string $estado = 'nuevo',
    ): Ticket {
        return Ticket::create([
            'conversacion_id' => $conversacion->id,
            'solicitante_id' => $this->docente->id,
            'categoria_id' => $this->categoria->id,
            'asunto' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
            'estado' => $estado,
        ]);
    }

    private function asignar(Ticket $ticket, User $tecnico): Asignacion
    {
        $ticket->update(['estado' => 'asignado']);

        return $ticket->asignaciones()->create([
            'usuario_id' => $tecnico->id,
            'estado' => 'activa',
        ]);
    }

    public function test_director_lista_todas_las_conversaciones(): void
    {
        $faq = Faq::create([
            'pregunta' => '¿Cómo accedo a Moodle?',
            'respuesta' => 'Usa tu correo institucional.',
            'activo' => true,
        ]);
        $primera = $this->crearConversacion(faq: $faq);
        $this->crearConversacion('resuelta');
        $tercera = $this->crearConversacion('escalada');

        $ticket = $this->crearTicket($primera);
        $primera->mensajes()->create([
            'emisor' => 'visitante',
            'contenido' => 'No puedo entrar a Moodle.',
        ]);

        $respuesta = $this->como($this->director)
            ->getJson('/api/conversaciones')
            ->assertOk()
            ->assertJsonCount(3)
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'estado',
                    'faq_id',
                    'faq',
                    'ticket_id',
                    'fecha_creacion',
                    'primer_mensaje',
                ],
            ]);

        $respuesta->assertJsonFragment([
            'id' => $primera->id,
            'ticket_id' => $ticket->id,
            'primer_mensaje' => 'No puedo entrar a Moodle.',
        ]);
        $respuesta->assertJsonPath('0.id', $tercera->id);
    }

    public function test_tecnico_lista_solo_conversaciones_de_sus_tickets(): void
    {
        $conversacionUno = $this->crearConversacion('escalada');
        $ticketUno = $this->crearTicket($conversacionUno);
        $this->asignar($ticketUno, $this->tecnico);

        $conversacionDos = $this->crearConversacion('escalada');
        $ticketDos = $this->crearTicket($conversacionDos);
        $this->asignar($ticketDos, $this->tecnicoDos);

        $this->crearConversacion('resuelta');

        $this->como($this->tecnico)
            ->getJson('/api/conversaciones')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $conversacionUno->id);
    }

    public function test_tecnico_deja_de_ver_una_conversacion_reasignada(): void
    {
        $conversacion = $this->crearConversacion('escalada');
        $ticket = $this->crearTicket($conversacion);
        $this->asignar($ticket, $this->tecnico);

        $ticket->asignaciones()
            ->where('estado', 'activa')
            ->update(['estado' => 'reasignada']);
        $ticket->asignaciones()->create([
            'usuario_id' => $this->tecnicoDos->id,
            'estado' => 'activa',
        ]);

        $this->como($this->tecnico)
            ->getJson('/api/conversaciones')
            ->assertOk()
            ->assertJsonCount(0);

        $this->como($this->tecnicoDos)
            ->getJson('/api/conversaciones')
            ->assertOk()
            ->assertJsonCount(1);
    }

    public function test_solicitante_no_puede_listar_conversaciones(): void
    {
        $this->como($this->docente)
            ->getJson('/api/conversaciones')
            ->assertForbidden();
    }

    public function test_director_ve_el_detalle_completo(): void
    {
        $faq = Faq::create([
            'pregunta' => '¿Cómo accedo a Moodle?',
            'respuesta' => 'Usa tu correo institucional.',
            'activo' => true,
        ]);
        $conversacion = $this->crearConversacion('escalada', $faq);
        $ticket = $this->crearTicket($conversacion);
        $mensaje = $conversacion->mensajes()->create([
            'emisor' => 'visitante',
            'contenido' => 'No puedo entrar a Moodle.',
        ]);
        $conversacion->mensajes()->create([
            'emisor' => 'bot',
            'contenido' => 'Ingresa con tu correo institucional.',
        ]);
        Adjunto::create([
            'mensaje_id' => $mensaje->id,
            'nombre_original' => 'captura.png',
            'ruta' => 'adjuntos/captura.png',
        ]);

        $this->como($this->director)
            ->getJson("/api/conversaciones/{$conversacion->id}")
            ->assertOk()
            ->assertJsonPath('id', $conversacion->id)
            ->assertJsonPath('estado', 'escalada')
            ->assertJsonPath('faq.pregunta', '¿Cómo accedo a Moodle?')
            ->assertJsonPath('ticket_id', $ticket->id)
            ->assertJsonCount(2, 'mensajes')
            ->assertJsonPath('mensajes.0.contenido', 'No puedo entrar a Moodle.')
            ->assertJsonPath('mensajes.0.adjunto.nombre_original', 'captura.png');
    }

    public function test_conversacion_sin_faq_y_sin_ticket(): void
    {
        $conversacion = $this->crearConversacion('resuelta');

        $this->como($this->director)
            ->getJson("/api/conversaciones/{$conversacion->id}")
            ->assertOk()
            ->assertJsonPath('faq', null)
            ->assertJsonPath('ticket_id', null);
    }

    public function test_tecnico_asignado_ve_el_detalle(): void
    {
        $conversacion = $this->crearConversacion('escalada');
        $ticket = $this->crearTicket($conversacion);
        $this->asignar($ticket, $this->tecnico);
        $conversacion->mensajes()->create([
            'emisor' => 'visitante',
            'contenido' => 'Mensaje del solicitante.',
        ]);

        $this->como($this->tecnico)
            ->getJson("/api/conversaciones/{$conversacion->id}")
            ->assertOk()
            ->assertJsonPath('id', $conversacion->id);
    }

    public function test_tecnico_no_asignado_no_ve_el_detalle(): void
    {
        $conversacion = $this->crearConversacion('escalada');
        $ticket = $this->crearTicket($conversacion);
        $this->asignar($ticket, $this->tecnico);

        $this->como($this->tecnicoDos)
            ->getJson("/api/conversaciones/{$conversacion->id}")
            ->assertForbidden();
    }

    public function test_conversacion_inexistente_devuelve_404(): void
    {
        $this->como($this->director)
            ->getJson('/api/conversaciones/999')
            ->assertNotFound();
    }

    public function test_solicitante_no_ve_el_detalle(): void
    {
        $conversacion = $this->crearConversacion('escalada');

        $this->como($this->docente)
            ->getJson("/api/conversaciones/{$conversacion->id}")
            ->assertForbidden();
    }
}
