<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Rol;
use App\Models\Ticket;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusquedaTest extends TestCase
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

    private function crearTicket(Usuario $solicitante, string $titulo, string $descripcion): Ticket
    {
        $conversacion = Conversacion::create([
            'token_hash' => hash('sha256', uniqid('', true)),
            'estado' => 'escalada',
        ]);

        return Ticket::create([
            'conversacion_id' => $conversacion->getKey(),
            'solicitante_ci' => $solicitante->getKey(),
            'categoria_id' => $this->categoria->getKey(),
            'titulo' => $titulo,
            'descripcion' => $descripcion,
            'estado' => 'nuevo',
        ]);
    }

    public function test_director_busca_en_tickets_y_faq(): void
    {
        $director = $this->crearUsuario('Director');
        $docente = $this->crearUsuario('Docente');
        $this->crearTicket($docente, 'No puedo entrar a Moodle', 'El acceso falla.');
        $this->crearTicket($docente, 'Correo lleno', 'No recibo mensajes.');

        Faq::create([
            'pregunta' => '¿Cómo accedo a Moodle?',
            'respuesta' => 'Usa tu correo institucional.',
            'activo' => true,
        ]);

        $this->actingAs($director)
            ->getJson('/api/buscar?q=moodle')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(1, 'data.tickets')
            ->assertJsonPath('data.tickets.0.titulo', 'No puedo entrar a Moodle')
            ->assertJsonCount(1, 'data.faqs');
    }

    public function test_estudiante_solo_busca_sus_tickets(): void
    {
        $estudiante = $this->crearUsuario('Estudiante');
        $otro = $this->crearUsuario('Docente');

        $this->crearTicket($estudiante, 'Error al subir tarea de Moodle', 'No se adjunta.');
        $this->crearTicket($otro, 'Error en Moodle ajeno', 'Otro usuario.');

        $this->actingAs($estudiante)
            ->getJson('/api/buscar?q=moodle')
            ->assertOk()
            ->assertJsonCount(1, 'data.tickets')
            ->assertJsonPath('data.tickets.0.solicitante.ci', $estudiante->getKey());
    }

    public function test_tecnico_solo_busca_tickets_asignados(): void
    {
        $tecnico = $this->crearUsuario('Técnico');
        $docente = $this->crearUsuario('Docente');

        $asignado = $this->crearTicket($docente, 'Falla de Moodle asignada', 'Casos.');
        $this->crearTicket($docente, 'Falla de Moodle sin asignar', 'Casos.');

        $asignado->update([
            'tecnico_ci' => $tecnico->getKey(),
            'fecha_asignacion' => now(),
        ]);

        $this->actingAs($tecnico)
            ->getJson('/api/buscar?q=moodle')
            ->assertOk()
            ->assertJsonCount(1, 'data.tickets')
            ->assertJsonPath('data.tickets.0.ticket_id', $asignado->getKey());
    }

    public function test_rechaza_consultas_muy_cortas(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->getJson('/api/buscar?q=mo')
            ->assertUnprocessable()
            ->assertJsonStructure(['status', 'data' => ['q']]);
    }

    public function test_invitado_no_busca(): void
    {
        $this->getJson('/api/buscar?q=moodle')
            ->assertUnauthorized()
            ->assertJsonPath('status', 'fail');
    }
}
