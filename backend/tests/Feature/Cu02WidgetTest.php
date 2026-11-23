<?php

namespace Tests\Feature;

use App\Models\Conversacion;
use App\Models\Faq;
use App\Models\Mensaje;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class Cu02WidgetTest extends TestCase
{
    use RefreshDatabase;

    private function crearConversacion(string $token = 'token-demo', string $estado = 'abierta'): Conversacion
    {
        return Conversacion::create([
            'token_hash' => hash('sha256', $token),
            'estado' => $estado,
        ]);
    }

    private function crearFaq(): Faq
    {
        return Faq::create([
            'pregunta' => '¿Cómo recupero mi contraseña de Moodle?',
            'respuesta' => 'Usa la opción Olvidé mi contraseña en el inicio de sesión.',
            'activo' => true,
        ]);
    }

    private function simularIa(
        string $texto = 'Respuesta del asistente',
        ?int $faqId = null,
    ): void {
        Http::fake([
            'api.groq.com/*' => Http::response([
                'choices' => [
                    [
                        'message' => [
                            'content' => json_encode([
                                'respuesta' => $texto,
                                'faq_id' => $faqId,
                            ]),
                        ],
                    ],
                ],
            ]),
        ]);
    }

    public function test_primer_mensaje_crea_conversacion_con_token_hasheado(): void
    {
        $this->crearFaq();
        $this->simularIa();

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola, no puedo entrar a Moodle.',
        ]);

        $respuesta->assertCreated()
            ->assertJsonPath('data.estado', 'abierta')
            ->assertJsonPath('data.mensaje.emisor', 'visitante')
            ->assertJsonPath('data.respuesta.emisor', 'bot')
            ->assertJsonPath('data.respuesta.contenido', 'Respuesta del asistente');

        $token = $respuesta->json('data.token');
        $conversacion = Conversacion::findOrFail($respuesta->json('data.conversacion_id'));

        $this->assertIsString($token);
        $this->assertSame(64, strlen($token));
        $this->assertSame(hash('sha256', $token), $conversacion->token_hash);
        $this->assertNotSame($token, $conversacion->token_hash);
        $this->assertSame(2, Mensaje::count());
    }

    public function test_mensaje_siguiente_con_token_valido_responde_200(): void
    {
        $this->crearFaq();
        $this->simularIa('Respuesta de continuación');
        $conversacion = $this->crearConversacion();

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Sigo sin poder entrar.',
            'conversacion_id' => $conversacion->getKey(),
            'token' => 'token-demo',
        ]);

        $respuesta->assertOk()
            ->assertJsonPath('data.conversacion_id', $conversacion->getKey())
            ->assertJsonPath('data.respuesta.contenido', 'Respuesta de continuación')
            ->assertJsonMissingPath('data.token');

        $this->assertSame(2, Mensaje::count());
    }

    public function test_token_invalido_devuelve_403(): void
    {
        $this->simularIa();
        $conversacion = $this->crearConversacion();

        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola',
            'conversacion_id' => $conversacion->getKey(),
            'token' => 'token-incorrecto',
        ])->assertForbidden()
            ->assertJsonPath('data', 'No autorizado para esta conversación.');

        $this->assertSame(0, Mensaje::count());
    }

    public function test_conversacion_inexistente_devuelve_404(): void
    {
        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola',
            'conversacion_id' => 999,
            'token' => 'token-demo',
        ])->assertNotFound()
            ->assertJsonPath('data', 'Conversación no encontrada.');
    }

    public function test_conversacion_escalada_no_admite_mensajes(): void
    {
        $conversacion = $this->crearConversacion(estado: 'escalada');

        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola',
            'conversacion_id' => $conversacion->getKey(),
            'token' => 'token-demo',
        ])->assertStatus(422)
            ->assertJsonPath('data', 'La conversación no admite más mensajes.');
    }

    public function test_contenido_vacio_devuelve_422(): void
    {
        $this->postJson('/api/widget/mensajes', [
            'contenido' => '   ',
        ])->assertStatus(422)
            ->assertJsonStructure(['status', 'data' => ['contenido']]);
    }

    public function test_token_es_obligatorio_al_continuar_una_conversacion(): void
    {
        $conversacion = $this->crearConversacion();

        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola',
            'conversacion_id' => $conversacion->getKey(),
        ])->assertStatus(422)
            ->assertJsonStructure(['status', 'data' => ['token']]);
    }

    public function test_sin_faqs_responde_invitacion_a_ticket_sin_llamar_a_la_ia(): void
    {
        Http::fake();

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Tengo una consulta.',
        ]);

        $respuesta->assertCreated();
        $this->assertStringContainsString('ticket', $respuesta->json('data.respuesta.contenido'));
        Http::assertNothingSent();
    }

    public function test_la_ia_recibe_las_faq_activas_como_contexto(): void
    {
        $faq = $this->crearFaq();
        $this->simularIa();

        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'No puedo entrar a Moodle.',
        ])->assertCreated();

        Http::assertSent(function ($peticion) use ($faq): bool {
            $mensajes = $peticion->data()['messages'] ?? [];
            $contexto = $mensajes[0]['content'] ?? '';

            return str_contains($contexto, $faq->pregunta)
                && str_contains($contexto, $faq->respuesta)
                && ($mensajes[1]['content'] ?? '') === 'No puedo entrar a Moodle.';
        });
    }

    public function test_atribuye_la_faq_que_uso_la_ia(): void
    {
        $faq = $this->crearFaq();
        $this->simularIa(faqId: $faq->faq_id);

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'No puedo recuperar mi contraseña de Moodle.',
        ]);

        $respuesta->assertCreated();
        $this->assertSame(
            $faq->getKey(),
            Conversacion::findOrFail($respuesta->json('data.conversacion_id'))->faq_id
        );
    }

    public function test_no_atribuye_faq_cuando_la_ia_no_la_uso(): void
    {
        $this->crearFaq();
        $this->simularIa();

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola, buenas tardes.',
        ]);

        $respuesta->assertCreated();
        $this->assertNull(
            Conversacion::findOrFail($respuesta->json('data.conversacion_id'))->faq_id
        );
    }

    public function test_ignora_un_faq_id_que_no_existe(): void
    {
        $this->crearFaq();
        $this->simularIa(faqId: 9999);

        $respuesta = $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola, necesito ayuda.',
        ]);

        $respuesta->assertCreated();
        $this->assertNull(
            Conversacion::findOrFail($respuesta->json('data.conversacion_id'))->faq_id
        );
    }

    public function test_error_de_la_ia_devuelve_502_sin_guardar_mensajes(): void
    {
        $this->crearFaq();
        Http::fake([
            'api.groq.com/*' => Http::response(['error' => 'sin servicio'], 500),
        ]);

        $this->postJson('/api/widget/mensajes', [
            'contenido' => 'Hola',
        ])->assertStatus(502)
            ->assertJsonPath('status', 'error')
            ->assertJsonPath('message', 'El asistente no está disponible. Intenta de nuevo o abre un ticket.')
            ->assertJsonPath('code', 502);

        $this->assertSame(0, Conversacion::count());
        $this->assertSame(0, Mensaje::count());
    }
}
