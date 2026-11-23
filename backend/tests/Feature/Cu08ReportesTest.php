<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\Usuario;
use Carbon\Carbon;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu08ReportesTest extends TestCase
{
    use RefreshDatabase;

    private Usuario $director;

    private Usuario $tecnico;

    private Usuario $docente;

    private Categoria $categoriaUno;

    private Categoria $categoriaDos;

    private Faq $faqUno;

    private Faq $faqDos;

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-11-21 12:00:00'));

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');

        $this->director = $this->crearUsuario('Director');
        $this->tecnico = $this->crearUsuario('Técnico', 'tecnico@tecnoweb.org.bo');
        $this->docente = $this->crearUsuario('Docente');

        $this->categoriaUno = Categoria::create([
            'nombre' => 'Acceso y contraseñas',
            'descripcion' => 'Inicio de sesión.',
            'activo' => true,
        ]);
        $this->categoriaDos = Categoria::create([
            'nombre' => 'Moodle',
            'descripcion' => 'Aula virtual.',
            'activo' => true,
        ]);

        $this->faqUno = Faq::create([
            'pregunta' => '¿Cómo accedo a Moodle?',
            'respuesta' => 'Usa tu correo institucional.',
            'activo' => true,
        ]);
        $this->faqDos = Faq::create([
            'pregunta' => '¿Cómo restablezco mi contraseña?',
            'respuesta' => 'Usa la opción Olvidé mi contraseña.',
            'activo' => true,
        ]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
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

    private function crearTicket(
        Carbon $fecha,
        string $estado = 'nuevo',
        ?Categoria $categoria = null,
        ?Usuario $tecnico = null,
    ): Ticket {
        static $numero = 0;
        $numero++;

        $conversacion = Conversacion::create([
            'token_hash' => hash('sha256', "ticket-conv-{$numero}"),
            'estado' => 'abierta',
        ]);

        $ticket = Ticket::create([
            'conversacion_id' => $conversacion->getKey(),
            'solicitante_ci' => $this->docente->getKey(),
            'categoria_id' => ($categoria ?? $this->categoriaUno)->getKey(),
            'titulo' => 'Ticket de prueba',
            'descripcion' => 'Descripción de prueba para el reporte.',
            'estado' => $estado,
            'fecha_resuelto' => $estado === 'resuelto'
                ? $fecha->copy()->addHours(4)
                : null,
        ]);

        $ticket->forceFill(['fecha_creacion' => $fecha])->save();

        if ($tecnico) {
            $ticket->update([
                'tecnico_ci' => $tecnico->getKey(),
                'fecha_asignacion' => now(),
            ]);
        }

        return $ticket;
    }

    private function crearConversacion(
        Carbon $fecha,
        string $estado,
        ?Faq $faq = null,
    ): Conversacion {
        static $numero = 0;
        $numero++;

        $conversacion = Conversacion::create([
            'token_hash' => hash('sha256', "bot-conv-{$numero}"),
            'faq_id' => $faq?->getKey(),
            'estado' => $estado,
        ]);

        $conversacion->forceFill(['fecha_creacion' => $fecha])->save();

        return $conversacion;
    }

    public function test_reporte_tickets_usa_ultimos_30_dias_por_defecto(): void
    {
        $this->crearTicket(
            Carbon::parse('2026-11-20 09:00:00'),
            'nuevo'
        );
        $this->crearTicket(
            Carbon::parse('2026-11-10 09:00:00'),
            'resuelto',
            $this->categoriaDos,
            $this->tecnico
        );
        $this->crearTicket(Carbon::parse('2026-10-01 09:00:00'), 'cerrado');

        $respuesta = $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets')
            ->assertOk()
            ->assertJsonPath('data.periodo.desde', '2026-10-22')
            ->assertJsonPath('data.periodo.hasta', '2026-11-21')
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.por_estado.nuevo', 1)
            ->assertJsonPath('data.por_estado.resuelto', 1)
            ->assertJsonPath('data.por_estado.cerrado', 0)
            ->assertJsonCount(2, 'data.por_categoria')
            ->assertJsonCount(1, 'data.por_tecnico')
            ->assertJsonPath('data.por_tecnico.0.tecnico', 'Técnico Prueba')
            ->assertJsonPath('data.por_tecnico.0.total', 1);

        $respuesta->assertJsonPath('data.por_categoria.0.total', 1);
    }

    public function test_reporte_tickets_filtra_por_rango(): void
    {
        $this->crearTicket(Carbon::parse('2026-11-05 09:00:00'));
        $this->crearTicket(Carbon::parse('2026-11-15 09:00:00'));

        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets?desde=2026-11-01&hasta=2026-11-10')
            ->assertOk()
            ->assertJsonPath('data.periodo.desde', '2026-11-01')
            ->assertJsonPath('data.periodo.hasta', '2026-11-10')
            ->assertJsonPath('data.total', 1);
    }

    public function test_reporte_tickets_rechaza_fechas_incompletas_o_invalidas(): void
    {
        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets?desde=2026-11-01')
            ->assertUnprocessable();

        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets?desde=2026-11-01&hasta=2026-10-01')
            ->assertUnprocessable();

        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets?desde=01-11-2026&hasta=10-11-2026')
            ->assertUnprocessable();
    }

    public function test_reporte_bot_cuenta_estados_y_faq_mas_usadas(): void
    {
        $this->crearConversacion(
            Carbon::parse('2026-11-20 09:00:00'),
            'resuelta',
            $this->faqUno
        );
        $this->crearConversacion(
            Carbon::parse('2026-11-19 09:00:00'),
            'resuelta',
            $this->faqUno
        );
        $this->crearConversacion(
            Carbon::parse('2026-11-18 09:00:00'),
            'escalada',
            $this->faqDos
        );
        $this->crearConversacion(
            Carbon::parse('2026-11-17 09:00:00'),
            'abierta'
        );
        $this->crearConversacion(
            Carbon::parse('2026-10-01 09:00:00'),
            'resuelta',
            $this->faqUno
        );

        $this->actingAs($this->director)
            ->getJson('/api/reportes/bot')
            ->assertOk()
            ->assertJsonPath('data.periodo.desde', '2026-10-22')
            ->assertJsonPath('data.periodo.hasta', '2026-11-21')
            ->assertJsonPath('data.total', 4)
            ->assertJsonPath('data.resueltas', 2)
            ->assertJsonPath('data.escaladas', 1)
            ->assertJsonPath('data.abiertas', 1)
            ->assertJsonCount(2, 'data.faq_mas_usadas')
            ->assertJsonPath('data.faq_mas_usadas.0.faq', '¿Cómo accedo a Moodle?')
            ->assertJsonPath('data.faq_mas_usadas.0.total', 2)
            ->assertJsonPath('data.faq_mas_usadas.1.total', 1);
    }

    public function test_reporte_bot_filtra_por_rango(): void
    {
        $this->crearConversacion(
            Carbon::parse('2026-11-05 09:00:00'),
            'resuelta',
            $this->faqUno
        );
        $this->crearConversacion(
            Carbon::parse('2026-11-15 09:00:00'),
            'escalada',
            $this->faqDos
        );

        $this->actingAs($this->director)
            ->getJson('/api/reportes/bot?desde=2026-11-01&hasta=2026-11-10')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.resueltas', 1)
            ->assertJsonCount(1, 'data.faq_mas_usadas');
    }

    public function test_reportes_sin_datos_devuelven_ceros(): void
    {
        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets')
            ->assertOk()
            ->assertJsonPath('data.total', 0)
            ->assertJsonCount(0, 'data.por_categoria')
            ->assertJsonCount(0, 'data.por_tecnico')
            ->assertJsonPath('data.por_estado.nuevo', 0)
            ->assertJsonPath('data.por_estado.cerrado', 0);

        $this->actingAs($this->director)
            ->getJson('/api/reportes/bot')
            ->assertOk()
            ->assertJsonPath('data.total', 0)
            ->assertJsonPath('data.resueltas', 0)
            ->assertJsonPath('data.escaladas', 0)
            ->assertJsonPath('data.abiertas', 0)
            ->assertJsonCount(0, 'data.faq_mas_usadas');
    }

    public function test_solo_el_director_accede_a_los_reportes(): void
    {
        $this->getJson('/api/reportes/tickets')->assertUnauthorized();
        $this->getJson('/api/reportes/bot')->assertUnauthorized();

        $this->actingAs($this->docente)
            ->getJson('/api/reportes/tickets')
            ->assertForbidden();

        $this->actingAs($this->docente)
            ->getJson('/api/reportes/bot')
            ->assertForbidden();
    }
}
