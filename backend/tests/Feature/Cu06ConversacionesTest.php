<?php

namespace Tests\Feature;

use App\Models\Adjunto;
use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu06ConversacionesTest extends TestCase
{
    use RefreshDatabase;

    private Usuario $director;

    private Usuario $tecnico;

    private Usuario $tecnicoDos;

    private Usuario $docente;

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

    private function crearUsuario(string $rol, ?string $correo = null): Usuario
    {
        return Usuario::create([
            'ci' => fake()->unique()->numberBetween(100000000, 999999999),
            'rol_id' => Rol::where('nombre', $rol)->value('rol_id'),
            'nombre' => $rol,
            'apellido' => 'Prueba',
            'correo' => $correo ?? mb_strtolower($rol).'@tecnoweb.org.bo',
            'contrasenia' => 'password',
            'activo' => true,
        ]);
    }

    private function como(Usuario $usuario): static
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
            'token_hash' => hash('sha256', "token-{$numero}"),
            'faq_id' => $faq?->getKey(),
            'estado' => $estado,
        ]);
    }

    private function crearTicket(
        Conversacion $conversacion,
        string $estado = 'nuevo',
    ): Ticket {
        return Ticket::create([
            'conversacion_id' => $conversacion->getKey(),
            'solicitante_ci' => $this->docente->getKey(),
            'categoria_id' => $this->categoria->getKey(),
            'titulo' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
            'estado' => $estado,
        ]);
    }

    private function asignar(Ticket $ticket, Usuario $tecnico): Ticket
    {
        $ticket->update([
            'tecnico_ci' => $tecnico->getKey(),
            'fecha_asignacion' => now(),
            'estado' => 'asignado',
        ]);

        return $ticket->refresh();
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
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure([
                'status',
                'data' => [
                    '*' => [
                        'conversacion_id',
                        'estado',
                        'faq_id',
                        'faq',
                        'ticket_id',
                        'fecha_creacion',
                        'primer_mensaje',
                    ],
                ],
            ]);

        $respuesta->assertJsonFragment([
            'conversacion_id' => $primera->getKey(),
            'ticket_id' => $ticket->getKey(),
            'primer_mensaje' => 'No puedo entrar a Moodle.',
        ]);
        $respuesta->assertJsonPath('data.0.conversacion_id', $tercera->getKey());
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
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.conversacion_id', $conversacionUno->getKey());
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
            'mensaje_id' => $mensaje->getKey(),
            'nombre_original' => 'captura.png',
            'ruta' => 'adjuntos/captura.png',
        ]);

        $this->como($this->director)
            ->getJson("/api/conversaciones/{$conversacion->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.conversacion_id', $conversacion->getKey())
            ->assertJsonPath('data.estado', 'escalada')
            ->assertJsonPath('data.faq.pregunta', '¿Cómo accedo a Moodle?')
            ->assertJsonPath('data.ticket_id', $ticket->getKey())
            ->assertJsonCount(2, 'data.mensajes')
            ->assertJsonPath('data.mensajes.0.contenido', 'No puedo entrar a Moodle.')
            ->assertJsonPath('data.mensajes.0.adjunto.nombre_original', 'captura.png');
    }

    public function test_conversacion_sin_faq_y_sin_ticket(): void
    {
        $conversacion = $this->crearConversacion('resuelta');

        $this->como($this->director)
            ->getJson("/api/conversaciones/{$conversacion->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.faq', null)
            ->assertJsonPath('data.ticket_id', null);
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
            ->getJson("/api/conversaciones/{$conversacion->getKey()}")
            ->assertOk()
            ->assertJsonPath('data.conversacion_id', $conversacion->getKey());
    }

    public function test_tecnico_no_asignado_no_ve_el_detalle(): void
    {
        $conversacion = $this->crearConversacion('escalada');
        $ticket = $this->crearTicket($conversacion);
        $this->asignar($ticket, $this->tecnico);

        $this->como($this->tecnicoDos)
            ->getJson("/api/conversaciones/{$conversacion->getKey()}")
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
            ->getJson("/api/conversaciones/{$conversacion->getKey()}")
            ->assertForbidden();
    }
}
