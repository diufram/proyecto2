<?php

namespace Tests\Feature;

use App\Models\Categoria;
use App\Models\Faq;
use App\Models\Rol;
use App\Models\Usuario;
use Database\Seeders\RolSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Cu03BaseConocimientoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolSeeder::class);
        $this->withHeader('Origin', 'http://127.0.0.1:5173');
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

    private function crearFaq(array $datos = []): Faq
    {
        return Faq::create([
            'pregunta' => $datos['pregunta'] ?? '¿Cómo restablezco mi contraseña?',
            'respuesta' => $datos['respuesta'] ?? 'Usa la opción Olvidé mi contraseña.',
            'activo' => $datos['activo'] ?? true,
        ]);
    }

    private function crearCategoria(array $datos = []): Categoria
    {
        return Categoria::create([
            'nombre' => $datos['nombre'] ?? 'Moodle',
            'descripcion' => $datos['descripcion'] ?? 'Problemas con el aula virtual.',
            'activo' => $datos['activo'] ?? true,
        ]);
    }

    public function test_director_lista_faq_activas_e_inactivas(): void
    {
        $director = $this->crearUsuario('Director');
        $this->crearFaq();
        $this->crearFaq(['pregunta' => '¿Cuál es el horario?', 'activo' => false]);

        $this->actingAs($director)
            ->getJson('/api/faqs')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_director_registra_faq_activa(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->postJson('/api/faqs', [
                'pregunta' => '¿Cómo cambio mi foto de perfil?',
                'respuesta' => 'Ingresa a tu perfil y selecciona Cambiar foto.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.activo', true)
            ->assertJsonPath('data.pregunta', '¿Cómo cambio mi foto de perfil?');

        $this->assertDatabaseHas('faq', [
            'pregunta' => '¿Cómo cambio mi foto de perfil?',
            'activo' => true,
        ]);
    }

    public function test_faq_invalida_devuelve_422(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->postJson('/api/faqs', [
                'pregunta' => 'abc',
                'respuesta' => 'corta',
            ])
            ->assertUnprocessable()
            ->assertJsonStructure(['status', 'data' => ['pregunta', 'respuesta']]);
    }

    public function test_director_edita_solo_los_campos_enviados(): void
    {
        $director = $this->crearUsuario('Director');
        $faq = $this->crearFaq();

        $this->actingAs($director)
            ->patchJson("/api/faqs/{$faq->getKey()}", [
                'pregunta' => '¿Cómo recupero mi contraseña?',
            ])
            ->assertOk()
            ->assertJsonPath('data.pregunta', '¿Cómo recupero mi contraseña?')
            ->assertJsonPath('data.respuesta', $faq->respuesta);

        $this->assertDatabaseHas('faq', [
            'faq_id' => $faq->getKey(),
            'pregunta' => '¿Cómo recupero mi contraseña?',
        ]);
    }

    public function test_faq_inexistente_devuelve_404(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->patchJson('/api/faqs/999', ['pregunta' => 'Pregunta válida'])
            ->assertNotFound();
    }

    public function test_desactivar_y_reactivar_faq_son_idempotentes(): void
    {
        $director = $this->crearUsuario('Director');
        $faq = $this->crearFaq();

        $this->actingAs($director)
            ->patchJson("/api/faqs/{$faq->getKey()}/desactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', false);

        $this->actingAs($director)
            ->patchJson("/api/faqs/{$faq->getKey()}/desactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', false);

        $this->actingAs($director)
            ->patchJson("/api/faqs/{$faq->getKey()}/reactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', true);

        $this->actingAs($director)
            ->patchJson("/api/faqs/{$faq->getKey()}/reactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', true);
    }

    public function test_solicitante_no_puede_administrar_faq(): void
    {
        $docente = $this->crearUsuario('Docente');

        $this->actingAs($docente)
            ->postJson('/api/faqs', [
                'pregunta' => 'Pregunta de prueba',
                'respuesta' => 'Respuesta de prueba válida.',
            ])
            ->assertForbidden();
    }

    public function test_categorias_requieren_sesion(): void
    {
        $this->getJson('/api/categorias')->assertUnauthorized();
    }

    public function test_director_ve_categorias_activas_e_inactivas(): void
    {
        $director = $this->crearUsuario('Director');
        $this->crearCategoria();
        $this->crearCategoria(['nombre' => 'Otros', 'activo' => false]);

        $this->actingAs($director)
            ->getJson('/api/categorias')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_solicitante_solo_ve_categorias_activas(): void
    {
        $docente = $this->crearUsuario('Docente');
        $this->crearCategoria();
        $this->crearCategoria(['nombre' => 'Otros', 'activo' => false]);

        $this->actingAs($docente)
            ->getJson('/api/categorias')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nombre', 'Moodle');
    }

    public function test_director_registra_categoria_activa(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->postJson('/api/categorias', [
                'nombre' => 'Impresoras',
                'descripcion' => 'Problemas de impresión y escaneo.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.activo', true);
    }

    public function test_nombre_de_categoria_duplicado_devuelve_422(): void
    {
        $director = $this->crearUsuario('Director');
        $this->crearCategoria(['nombre' => 'Moodle']);

        $this->actingAs($director)
            ->postJson('/api/categorias', [
                'nombre' => 'Moodle',
                'descripcion' => 'Otra descripción.',
            ])
            ->assertUnprocessable()
            ->assertJsonStructure(['status', 'data' => ['nombre']]);
    }

    public function test_director_edita_categoria_conservando_su_nombre(): void
    {
        $director = $this->crearUsuario('Director');
        $categoria = $this->crearCategoria(['nombre' => 'Moodle']);

        $this->actingAs($director)
            ->patchJson("/api/categorias/{$categoria->getKey()}", [
                'nombre' => 'Moodle',
                'descripcion' => 'Acceso a cursos y tareas.',
            ])
            ->assertOk()
            ->assertJsonPath('data.descripcion', 'Acceso a cursos y tareas.');
    }

    public function test_desactivar_y_reactivar_categoria(): void
    {
        $director = $this->crearUsuario('Director');
        $categoria = $this->crearCategoria();

        $this->actingAs($director)
            ->patchJson("/api/categorias/{$categoria->getKey()}/desactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', false);

        $this->actingAs($director)
            ->patchJson("/api/categorias/{$categoria->getKey()}/reactivar")
            ->assertOk()
            ->assertJsonPath('data.activo', true);
    }

    public function test_categoria_inexistente_devuelve_404(): void
    {
        $director = $this->crearUsuario('Director');

        $this->actingAs($director)
            ->patchJson('/api/categorias/999', ['nombre' => 'Impresoras'])
            ->assertNotFound();
    }

    public function test_solicitante_no_puede_crear_categorias(): void
    {
        $estudiante = $this->crearUsuario('Estudiante');

        $this->actingAs($estudiante)
            ->postJson('/api/categorias', ['nombre' => 'Impresoras'])
            ->assertForbidden();
    }
}
