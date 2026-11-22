<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FaqSeeder extends Seeder
{
    /**
     * Base de conocimiento inicial del bot.
     */
    public function run(): void
    {
        $ahora = now();

        $faqs = [
            ['pregunta' => '¿Cómo restablezco mi contraseña?', 'respuesta' => 'Usa la opción "Olvidé mi contraseña" en la pantalla de acceso y sigue el enlace enviado a tu correo institucional.'],
            ['pregunta' => '¿Cómo accedo a Moodle?', 'respuesta' => 'Ingresa a la plataforma con tu correo institucional y la misma contraseña de tu cuenta.'],
            ['pregunta' => 'No puedo enviar correos', 'respuesta' => 'Verifica tu conexión, la cuota de almacenamiento y que la dirección del destinatario sea correcta.'],
            ['pregunta' => '¿Cómo solicito soporte técnico?', 'respuesta' => 'Abre un ticket desde el sistema indicando categoría, asunto y una descripción del problema.'],
            ['pregunta' => '¿Qué hago si mi cuenta está bloqueada?', 'respuesta' => 'Espera unos minutos o solicita el desbloqueo a soporte indicando tu correo institucional.'],
            ['pregunta' => '¿Cuál es el horario de atención?', 'respuesta' => 'La mesa de ayuda atiende de lunes a viernes de 08:00 a 18:00.'],
        ];

        foreach ($faqs as $faq) {
            if (DB::table('faq')->where('pregunta', $faq['pregunta'])->exists()) {
                continue;
            }

            DB::table('faq')->insert([
                'pregunta' => $faq['pregunta'],
                'respuesta' => $faq['respuesta'],
                'activo' => true,
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }
    }
}
