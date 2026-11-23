<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Mensaje;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\Usuario;
use Carbon\Carbon;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class Cu07IndicadoresTest extends TestCase
{
    use RefreshDatabase;

    private Usuario $director;

    private Usuario $docente;

    private Categoria $categoria;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');

        $this->director = $this->crearUsuario('Director');
        $this->docente = $this->crearUsuario('Docente');

        $this->categoria = Categoria::create([
            'nombre' => 'Acceso y contraseñas',
            'descripcion' => 'Inicio de sesión y recuperación.',
            'activo' => true,
        ]);
    }

    private function crearUsuario(string $rol): Usuario
    {
        return Usuario::create([
            'ci' => fake()->unique()->numberBetween(100000000, 999999999),
            'rol_id' => Rol::where('nombre', $rol)->value('rol_id'),
            'nombre' => $rol,
            'apellido' => 'Prueba',
            'correo' => mb_strtolower($rol).'@tecnoweb.org.bo',
            'contrasenia' => 'password',
            'activo' => true,
        ]);
    }

    private function crearTicket(
        Carbon $creado,
        ?Carbon $resuelto = null,
    ): Ticket {
        static $numero = 0;
        $numero++;

        $conversacion = Conversacion::create([
            'token_hash' => hash('sha256', "token-{$numero}"),
            'estado' => 'abierta',
        ]);

        $ticket = Ticket::create([
            'conversacion_id' => $conversacion->getKey(),
            'solicitante_ci' => $this->docente->getKey(),
            'categoria_id' => $this->categoria->getKey(),
            'titulo' => 'No puedo entrar a Moodle',
            'descripcion' => 'Desde ayer el sistema me rechaza la contraseña.',
            'estado' => $resuelto ? 'resuelto' : 'nuevo',
        ]);

        $ticket->forceFill([
            'fecha_creacion' => $creado,
            'fecha_resuelto' => $resuelto,
        ])->save();

        return $ticket;
    }

    private function crearMensaje(
        Ticket $ticket,
        string $emisor,
        Carbon $fecha,
    ): Mensaje {
        $mensaje = $ticket->conversacion->mensajes()->create([
            'emisor' => $emisor,
            'contenido' => 'Mensaje de prueba.',
        ]);

        $mensaje->forceFill(['fecha_creacion' => $fecha])->save();

        return $mensaje;
    }

    private function promedio(TestResponse $respuesta, float $esperado): void
    {
        $this->assertEquals($esperado, $respuesta->json('data.promedio_horas'));
    }

    public function test_frt_usa_la_primera_respuesta_del_tecnico(): void
    {
        $ticket = $this->crearTicket(Carbon::parse('2026-11-01 08:00:00'));
        $this->crearMensaje($ticket, 'bot', Carbon::parse('2026-11-01 08:05:00'));
        $this->crearMensaje($ticket, 'tecnico', Carbon::parse('2026-11-01 10:00:00'));
        $this->crearMensaje($ticket, 'tecnico', Carbon::parse('2026-11-01 12:00:00'));

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/frt')
            ->assertOk()
            ->assertJsonPath('data.tickets_medidos', 1)
            ->assertJsonPath('data.tickets_sin_respuesta', 0)
            ->assertJsonPath('data.tickets_total', 1);

        $this->promedio($respuesta, 2.0);
    }

    public function test_frt_excluye_tickets_sin_respuesta_tecnica(): void
    {
        $conTecnico = $this->crearTicket(Carbon::parse('2026-11-01 08:00:00'));
        $this->crearMensaje(
            $conTecnico,
            'tecnico',
            Carbon::parse('2026-11-01 11:00:00')
        );

        $soloBot = $this->crearTicket(Carbon::parse('2026-11-02 08:00:00'));
        $this->crearMensaje($soloBot, 'bot', Carbon::parse('2026-11-02 08:05:00'));

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/frt')
            ->assertOk()
            ->assertJsonPath('data.tickets_medidos', 1)
            ->assertJsonPath('data.tickets_sin_respuesta', 1)
            ->assertJsonPath('data.tickets_total', 2);

        $this->promedio($respuesta, 3.0);
    }

    public function test_frt_promedia_varios_tickets(): void
    {
        $uno = $this->crearTicket(Carbon::parse('2026-11-01 08:00:00'));
        $this->crearMensaje($uno, 'tecnico', Carbon::parse('2026-11-01 10:00:00'));

        $dos = $this->crearTicket(Carbon::parse('2026-11-02 08:00:00'));
        $this->crearMensaje($dos, 'tecnico', Carbon::parse('2026-11-02 12:00:00'));

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/frt')
            ->assertOk()
            ->assertJsonPath('data.tickets_medidos', 2);

        $this->promedio($respuesta, 3.0);
    }

    public function test_frt_redondea_a_dos_decimales(): void
    {
        $ticket = $this->crearTicket(Carbon::parse('2026-11-01 08:00:00'));
        $this->crearMensaje(
            $ticket,
            'tecnico',
            Carbon::parse('2026-11-01 09:20:00')
        );

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/frt')
            ->assertOk();

        $this->promedio($respuesta, 1.33);
    }

    public function test_mttr_usa_fecha_resuelto_y_excluye_no_resueltos(): void
    {
        $uno = $this->crearTicket(
            Carbon::parse('2026-11-01 08:00:00'),
            Carbon::parse('2026-11-01 10:30:00')
        );
        $dos = $this->crearTicket(
            Carbon::parse('2026-11-02 08:00:00'),
            Carbon::parse('2026-11-02 13:00:00')
        );
        $this->crearTicket(Carbon::parse('2026-11-03 08:00:00'));

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/mttr')
            ->assertOk()
            ->assertJsonPath('data.tickets_medidos', 2)
            ->assertJsonPath('data.tickets_sin_resolver', 1)
            ->assertJsonPath('data.tickets_total', 3);

        $this->promedio($respuesta, 3.75);
    }

    public function test_mttr_es_tiempo_corrido_sin_descontar_fines_de_semana(): void
    {
        $this->crearTicket(
            Carbon::parse('2026-11-06 18:00:00'),
            Carbon::parse('2026-11-07 18:00:00')
        );

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/indicadores/mttr')
            ->assertOk()
            ->assertJsonPath('data.tickets_medidos', 1);

        $this->promedio($respuesta, 24.0);
    }

    public function test_sin_tickets_devuelve_ceros(): void
    {
        $frt = $this->actingAs($this->director)
            ->getJson('/api/indicadores/frt')
            ->assertOk()
            ->assertJsonPath('data.promedio_horas', 0)
            ->assertJsonPath('data.tickets_medidos', 0)
            ->assertJsonPath('data.tickets_sin_respuesta', 0)
            ->assertJsonPath('data.tickets_total', 0);

        $this->promedio($frt, 0.0);

        $mttr = $this->actingAs($this->director)
            ->getJson('/api/indicadores/mttr')
            ->assertOk()
            ->assertJsonPath('data.promedio_horas', 0)
            ->assertJsonPath('data.tickets_medidos', 0)
            ->assertJsonPath('data.tickets_sin_resolver', 0)
            ->assertJsonPath('data.tickets_total', 0);

        $this->promedio($mttr, 0.0);
    }

    public function test_solo_el_director_accede_a_los_indicadores(): void
    {
        $this->getJson('/api/indicadores/frt')->assertUnauthorized();
        $this->getJson('/api/indicadores/mttr')->assertUnauthorized();

        $this->actingAs($this->docente)
            ->getJson('/api/indicadores/frt')
            ->assertForbidden();

        $this->actingAs($this->docente)
            ->getJson('/api/indicadores/mttr')
            ->assertForbidden();
    }
}
