<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ConfiguracionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolSeeder::class);
    }

    private function crearUsuario(string $rol = 'Estudiante', ?string $correo = null): Usuario
    {
        return Usuario::create([
            'ci' => fake()->unique()->numberBetween(100000000, 999999999),
            'rol_id' => Rol::where('nombre', $rol)->value('rol_id'),
            'nombre' => 'Usuario',
            'apellido' => 'Prueba',
            'correo' => $correo ?? mb_strtolower($rol).'@tecnoweb.org.bo',
            'contrasenia' => 'password',
            'activo' => true,
        ]);
    }

    public function test_invitado_no_accede_a_la_configuracion(): void
    {
        $this->getJson('/api/configuracion')
            ->assertUnauthorized()
            ->assertJsonPath('status', 'fail');
    }

    public function test_obtiene_la_configuracion_por_defecto(): void
    {
        $usuario = $this->crearUsuario();

        $this->actingAs($usuario)
            ->getJson('/api/configuracion')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.tema', 'jovenes')
            ->assertJsonPath('data.modo', 'claro')
            ->assertJsonPath('data.contraste', 'normal')
            ->assertJsonPath('data.tamano_fuente', 100);

        $this->assertDatabaseHas('configuracion', [
            'usuario_ci' => $usuario->getKey(),
        ]);
    }

    public function test_actualiza_la_configuracion(): void
    {
        $usuario = $this->crearUsuario();

        $this->actingAs($usuario)
            ->patchJson('/api/configuracion', [
                'tema' => 'adultos',
                'modo' => 'oscuro',
                'contraste' => 'alto',
                'tamano_fuente' => 130,
            ])
            ->assertOk()
            ->assertJsonPath('data.tema', 'adultos')
            ->assertJsonPath('data.modo', 'oscuro')
            ->assertJsonPath('data.contraste', 'alto')
            ->assertJsonPath('data.tamano_fuente', 130);

        $this->assertDatabaseHas('configuracion', [
            'usuario_ci' => $usuario->getKey(),
            'tema' => 'adultos',
            'modo' => 'oscuro',
            'contraste' => 'alto',
            'tamano_fuente' => 130,
        ]);
    }

    public function test_valida_los_valores_permitidos(): void
    {
        $usuario = $this->crearUsuario();

        $this->actingAs($usuario)
            ->patchJson('/api/configuracion', [
                'tema' => 'otro',
                'modo' => 'auto',
                'contraste' => 'medio',
                'tamano_fuente' => 200,
            ])
            ->assertUnprocessable()
            ->assertJsonStructure([
                'status',
                'data' => ['tema', 'modo', 'contraste', 'tamano_fuente'],
            ]);
    }

    public function test_cada_usuario_tiene_su_propia_configuracion(): void
    {
        $uno = $this->crearUsuario('Docente', 'docente@tecnoweb.org.bo');
        $dos = $this->crearUsuario('Estudiante', 'estudiante@tecnoweb.org.bo');

        $this->actingAs($uno)->patchJson('/api/configuracion', [
            'tema' => 'ninos',
            'modo' => 'claro',
            'contraste' => 'normal',
            'tamano_fuente' => 110,
        ])->assertOk();

        $this->actingAs($dos)
            ->getJson('/api/configuracion')
            ->assertOk()
            ->assertJsonPath('data.tema', 'jovenes')
            ->assertJsonPath('data.tamano_fuente', 100);
    }
}
