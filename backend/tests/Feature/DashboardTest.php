<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Notificacion;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    private Categoria $categoria;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolSeeder::class);
        $this->categoria = Categoria::create([
            'nombre' => 'Moodle',
            'descripcion' => 'Acceso al aula virtual.',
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

    private function crearTicket(
        Usuario $solicitante,
        string $estado = 'nuevo',
        ?string $fechaResuelto = null
    ): Ticket {
        $conversacion = Conversacion::create([
            'token_hash' => hash('sha256', uniqid('', true)),
            'estado' => 'escalada',
        ]);

        return Ticket::create([
            'conversacion_id' => $conversacion->getKey(),
            'solicitante_ci' => $solicitante->getKey(),
            'categoria_id' => $this->categoria->getKey(),
            'titulo' => 'Consulta de prueba',
            'descripcion' => 'Descripción de prueba.',
            'estado' => $estado,
            'fecha_resuelto' => $fechaResuelto,
        ]);
    }

    public function test_director_ve_todos_los_tickets_e_indicadores(): void
    {
        $director = $this->crearUsuario('Director');
        $docente = $this->crearUsuario('Docente');
        $estudiante = $this->crearUsuario('Estudiante');

        $this->crearTicket($docente, 'nuevo');
        $this->crearTicket($estudiante, 'resuelto', now()->toDateTimeString());

        Notificacion::create([
            'ticket_id' => Ticket::firstOrFail()->getKey(),
            'titulo' => '[Ticket #1] Ticket recibido',
            'contenido' => 'Tu ticket fue registrado.',
        ]);

        $this->actingAs($director)
            ->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.abiertos', 1)
            ->assertJsonPath('data.sin_asignar', 1)
            ->assertJsonPath('data.por_estado.nuevo', 1)
            ->assertJsonPath('data.por_estado.resuelto', 1)
            ->assertJsonCount(2, 'data.ultimos_tickets')
            ->assertJsonStructure([
                'data' => [
                    'indicadores' => ['frt', 'mttr'],
                    'notificaciones',
                ],
            ]);
    }

    public function test_estudiante_solo_ve_sus_tickets(): void
    {
        $estudiante = $this->crearUsuario('Estudiante');
        $docente = $this->crearUsuario('Docente');

        $this->crearTicket($estudiante);
        $this->crearTicket($docente);

        $this->actingAs($estudiante)
            ->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.ultimos_tickets.0.solicitante.ci', $estudiante->getKey())
            ->assertJsonMissingPath('data.indicadores');
    }

    public function test_tecnico_solo_ve_sus_asignados(): void
    {
        $tecnico = $this->crearUsuario('Técnico');
        $docente = $this->crearUsuario('Docente');

        $asignado = $this->crearTicket($docente, 'asignado');
        $this->crearTicket($docente, 'nuevo');

        $asignado->update([
            'tecnico_ci' => $tecnico->getKey(),
            'fecha_asignacion' => now(),
        ]);

        $this->actingAs($tecnico)
            ->getJson('/api/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.ultimos_tickets.0.ticket_id', $asignado->getKey());
    }

    public function test_invitado_no_accede_al_dashboard(): void
    {
        $this->getJson('/api/dashboard')
            ->assertUnauthorized()
            ->assertJsonPath('status', 'fail');
    }
}
