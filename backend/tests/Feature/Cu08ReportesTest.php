<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu08ReportesTest extends TestCase
{
    use RefreshDatabase;

    private User $director;

    private User $tecnico;

    private User $docente;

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

    private function crearTicket(
        Carbon $fecha,
        string $estado = 'nuevo',
        ?Categoria $categoria = null,
        ?User $tecnico = null,
    ): Ticket {
        static $numero = 0;
        $numero++;

        $conversacion = Conversacion::create([
            'token' => "ticket-conv-{$numero}",
            'estado' => 'abierta',
        ]);

        $ticket = Ticket::create([
            'conversacion_id' => $conversacion->id,
            'solicitante_id' => $this->docente->id,
            'categoria_id' => ($categoria ?? $this->categoriaUno)->id,
            'asunto' => 'Ticket de prueba',
            'descripcion' => 'Descripción de prueba para el reporte.',
            'estado' => $estado,
            'fecha_resuelto' => $estado === 'resuelto'
                ? $fecha->copy()->addHours(4)
                : null,
        ]);

        $ticket->forceFill(['fecha_creacion' => $fecha])->save();

        if ($tecnico) {
            $ticket->asignaciones()->create([
                'usuario_id' => $tecnico->id,
                'estado' => 'activa',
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
            'token' => "bot-conv-{$numero}",
            'faq_id' => $faq?->id,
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
            ->assertJsonPath('periodo.desde', '2026-10-22')
            ->assertJsonPath('periodo.hasta', '2026-11-21')
            ->assertJsonPath('total', 2)
            ->assertJsonPath('por_estado.nuevo', 1)
            ->assertJsonPath('por_estado.resuelto', 1)
            ->assertJsonPath('por_estado.cerrado', 0)
            ->assertJsonCount(2, 'por_categoria')
            ->assertJsonCount(1, 'por_tecnico')
            ->assertJsonPath('por_tecnico.0.tecnico', 'Técnico Prueba')
            ->assertJsonPath('por_tecnico.0.total', 1);

        $respuesta->assertJsonPath('por_categoria.0.total', 1);
    }

    public function test_reporte_tickets_filtra_por_rango(): void
    {
        $this->crearTicket(Carbon::parse('2026-11-05 09:00:00'));
        $this->crearTicket(Carbon::parse('2026-11-15 09:00:00'));

        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets?desde=2026-11-01&hasta=2026-11-10')
            ->assertOk()
            ->assertJsonPath('periodo.desde', '2026-11-01')
            ->assertJsonPath('periodo.hasta', '2026-11-10')
            ->assertJsonPath('total', 1);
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
            ->assertJsonPath('periodo.desde', '2026-10-22')
            ->assertJsonPath('periodo.hasta', '2026-11-21')
            ->assertJsonPath('total', 4)
            ->assertJsonPath('resueltas', 2)
            ->assertJsonPath('escaladas', 1)
            ->assertJsonPath('abiertas', 1)
            ->assertJsonCount(2, 'faq_mas_usadas')
            ->assertJsonPath('faq_mas_usadas.0.faq', '¿Cómo accedo a Moodle?')
            ->assertJsonPath('faq_mas_usadas.0.total', 2)
            ->assertJsonPath('faq_mas_usadas.1.total', 1);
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
            ->assertJsonPath('total', 1)
            ->assertJsonPath('resueltas', 1)
            ->assertJsonCount(1, 'faq_mas_usadas');
    }

    public function test_reportes_sin_datos_devuelven_ceros(): void
    {
        $this->actingAs($this->director)
            ->getJson('/api/reportes/tickets')
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonCount(0, 'por_categoria')
            ->assertJsonCount(0, 'por_tecnico')
            ->assertJsonPath('por_estado.nuevo', 0)
            ->assertJsonPath('por_estado.cerrado', 0);

        $this->actingAs($this->director)
            ->getJson('/api/reportes/bot')
            ->assertOk()
            ->assertJsonPath('total', 0)
            ->assertJsonPath('resueltas', 0)
            ->assertJsonPath('escaladas', 0)
            ->assertJsonPath('abiertas', 0)
            ->assertJsonCount(0, 'faq_mas_usadas');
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
