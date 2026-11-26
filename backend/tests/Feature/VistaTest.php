<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\Usuario;
use App\Models\Vista;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VistaTest extends TestCase
{
    use RefreshDatabase;

    public function test_registra_una_visita_publica(): void
    {
        $this->postJson('/api/vistas', ['pagina' => '/tickets'])
            ->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.pagina', '/tickets')
            ->assertJsonPath('data.total', 1);

        $this->assertDatabaseHas('vista', ['pagina' => '/tickets']);
    }

    public function test_acumula_las_visitas_por_pagina(): void
    {
        $this->postJson('/api/vistas', ['pagina' => '/tickets'])->assertCreated();
        $this->postJson('/api/vistas', ['pagina' => '/tickets'])->assertCreated();
        $this->postJson('/api/vistas', ['pagina' => '/faq'])
            ->assertCreated()
            ->assertJsonPath('data.total', 1);

        $this->assertSame(2, Vista::where('pagina', '/tickets')->count());
    }

    public function test_consulta_el_total_sin_registrar(): void
    {
        $this->postJson('/api/vistas', ['pagina' => '/faq'])->assertCreated();

        $this->getJson('/api/vistas?pagina=/faq')
            ->assertOk()
            ->assertJsonPath('data.total', 1);

        $this->assertSame(1, Vista::where('pagina', '/faq')->count());
    }

    public function test_valida_la_pagina(): void
    {
        $this->postJson('/api/vistas', ['pagina' => ''])
            ->assertUnprocessable()
            ->assertJsonStructure(['status', 'data' => ['pagina']]);
    }

    public function test_asocia_la_visita_al_usuario_autenticado(): void
    {
        $this->seed(RolSeeder::class);

        $usuario = Usuario::create([
            'ci' => 456,
            'rol_id' => Rol::where('nombre', 'Estudiante')->value('rol_id'),
            'nombre' => 'Estudiante',
            'apellido' => 'Prueba',
            'correo' => 'estudiante@tecnoweb.org.bo',
            'contrasenia' => 'password',
            'activo' => true,
        ]);

        $this->actingAs($usuario)
            ->postJson('/api/vistas', ['pagina' => '/tickets'])
            ->assertCreated();

        $this->assertDatabaseHas('vista', [
            'pagina' => '/tickets',
            'usuario_ci' => $usuario->getKey(),
        ]);
    }
}
