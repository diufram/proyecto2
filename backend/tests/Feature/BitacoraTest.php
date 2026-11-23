<?php

namespace Tests\Feature;

use App\Models\Bitacora;
use App\Models\Rol;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BitacoraTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolSeeder::class);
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

    public function test_director_lista_la_bitacora(): void
    {
        $director = $this->crearUsuario('Director');
        $tecnico = $this->crearUsuario('Técnico');

        Bitacora::create([
            'usuario_ci' => $director->getKey(),
            'accion' => 'login',
            'ip' => '127.0.0.1',
        ]);

        Bitacora::create([
            'usuario_ci' => $tecnico->getKey(),
            'accion' => 'login',
            'ip' => '127.0.0.1',
        ]);

        $this->actingAs($director)
            ->getJson('/api/bitacora')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.usuario', 'Técnico Prueba')
            ->assertJsonPath('data.0.accion', 'login')
            ->assertJsonPath('data.0.ip', '127.0.0.1')
            ->assertJsonPath('data.1.usuario', 'Director Prueba');
    }

    public function test_tecnico_no_accede_a_la_bitacora(): void
    {
        $tecnico = $this->crearUsuario('Técnico');

        $this->actingAs($tecnico)
            ->getJson('/api/bitacora')
            ->assertForbidden()
            ->assertJsonPath('status', 'fail');
    }

    public function test_invitado_no_accede_a_la_bitacora(): void
    {
        $this->getJson('/api/bitacora')
            ->assertUnauthorized()
            ->assertJsonPath('status', 'fail');
    }
}
