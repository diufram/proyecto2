<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu01GestionUsuariosTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');
    }

    private function crearUsuario(string $rol, array $datos = []): Usuario
    {
        return Usuario::create([
            'ci' => fake()->unique()->numberBetween(100000000, 999999999),
            'rol_id' => Rol::where('nombre', $rol)->value('rol_id'),
            'nombre' => $datos['nombre'] ?? 'Nombre',
            'apellido' => $datos['apellido'] ?? 'Apellido',
            'correo' => $datos['correo'] ?? mb_strtolower($rol).'@tecnoweb.org.bo',
            'contrasenia' => $datos['contrasenia'] ?? 'password',
            'activo' => $datos['activo'] ?? true,
        ]);
    }

    public function test_login_devuelve_usuario_y_rol(): void
    {
        $this->crearUsuario('Director');

        $respuesta = $this->postJson('/api/login', [
            'correo' => 'director@tecnoweb.org.bo',
            'contrasenia' => 'password',
        ]);

        $respuesta->assertOk()
            ->assertJsonPath('data.correo', 'director@tecnoweb.org.bo')
            ->assertJsonPath('data.rol.nombre', 'Director');

        $this->assertAuthenticated();
    }

    public function test_login_con_credenciales_incorrectas_devuelve_401(): void
    {
        $this->crearUsuario('Docente');

        $this->postJson('/api/login', [
            'correo' => 'docente@tecnoweb.org.bo',
            'contrasenia' => 'incorrecta',
        ])->assertUnauthorized();

        $this->assertGuest();
    }

    public function test_usuario_inactivo_no_puede_iniciar_sesion(): void
    {
        $this->crearUsuario('Docente', ['activo' => false]);

        $this->postJson('/api/login', [
            'correo' => 'docente@tecnoweb.org.bo',
            'contrasenia' => 'password',
        ])->assertForbidden();

        $this->assertGuest();
    }

    public function test_registro_de_solicitante_inicia_sesion(): void
    {
        $respuesta = $this->postJson('/api/registro-solicitante', [
            'ci' => 300000001,
            'nombre' => 'Ana',
            'apellido' => 'Pérez',
            'correo' => 'ANA.PEREZ@tecnoweb.org.bo',
            'rol' => 'Estudiante',
            'contrasenia' => 'password',
            'contrasenia_confirmation' => 'password',
        ]);

        $respuesta->assertCreated()
            ->assertJsonPath('data.correo', 'ana.perez@tecnoweb.org.bo')
            ->assertJsonPath('data.rol.nombre', 'Estudiante');

        $this->assertAuthenticated();
        $this->assertDatabaseHas('usuario', [
            'correo' => 'ana.perez@tecnoweb.org.bo',
            'nombre' => 'Ana',
        ]);
    }

    public function test_registro_publico_rechaza_rol_director(): void
    {
        $this->postJson('/api/registro-solicitante', [
            'ci' => 300000002,
            'nombre' => 'Intruso',
            'apellido' => 'Prueba',
            'correo' => 'intruso@tecnoweb.org.bo',
            'rol' => 'Director',
            'contrasenia' => 'password',
            'contrasenia_confirmation' => 'password',
        ])->assertUnprocessable();

        $this->assertDatabaseMissing('usuario', [
            'correo' => 'intruso@tecnoweb.org.bo',
        ]);
    }

    public function test_logout_invalida_la_sesion(): void
    {
        $this->crearUsuario('Técnico', ['correo' => 'tecnico@tecnoweb.org.bo']);

        $this->postJson('/api/login', [
            'correo' => 'tecnico@tecnoweb.org.bo',
            'contrasenia' => 'password',
        ])->assertOk();

        $this->assertAuthenticated('web');

        $this->postJson('/api/logout')->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertGuest('web');
    }

    public function test_director_lista_solicitantes_y_tecnicos(): void
    {
        $director = $this->crearUsuario('Director');
        $this->crearUsuario('Docente');
        $this->crearUsuario('Estudiante');
        $this->crearUsuario('Técnico');

        $this->actingAs($director)
            ->getJson('/api/solicitantes')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->actingAs($director)
            ->getJson('/api/tecnicos')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_solicitante_no_puede_administrar_usuarios(): void
    {
        $docente = $this->crearUsuario('Docente');

        $this->actingAs($docente)
            ->getJson('/api/solicitantes')
            ->assertForbidden();
    }

    public function test_director_registra_tecnico(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->postJson('/api/tecnicos', [
                'ci' => 300000003,
                'nombre' => 'Nuevo',
                'apellido' => 'Técnico',
                'correo' => 'nuevo.tecnico@tecnoweb.org.bo',
                'contrasenia' => 'password',
                'contrasenia_confirmation' => 'password',
            ])
            ->assertCreated()
            ->assertJsonPath('data.rol.nombre', 'Técnico')
            ->assertJsonPath('data.activo', true);
    }

    public function test_director_no_puede_desactivarse_ni_cambiar_su_rol(): void
    {
        $director = $this->crearUsuario('Director');
        $tecnicoRol = Rol::where('nombre', 'Técnico')->value('rol_id');

        $this->actingAs($director)
            ->patchJson("/api/usuarios/{$director->getKey()}/desactivar")
            ->assertUnprocessable();

        $this->actingAs($director)
            ->patchJson("/api/usuarios/{$director->getKey()}", [
                'ci' => $director->getKey(),
                'nombre' => $director->nombre,
                'apellido' => $director->apellido,
                'correo' => $director->correo,
                'rol_id' => $tecnicoRol,
            ])
            ->assertUnprocessable();
    }

    public function test_correo_duplicado_se_rechaza(): void
    {
        $this->crearUsuario('Docente');

        $this->postJson('/api/registro-solicitante', [
            'ci' => 300000004,
            'nombre' => 'Otro',
            'apellido' => 'Docente',
            'correo' => 'docente@tecnoweb.org.bo',
            'rol' => 'Docente',
            'contrasenia' => 'password',
            'contrasenia_confirmation' => 'password',
        ])->assertUnprocessable();
    }
}
