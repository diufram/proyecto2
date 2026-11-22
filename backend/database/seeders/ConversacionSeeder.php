<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ConversacionSeeder extends Seeder
{
    /**
     * Conversaciones de demostración para abrir tickets desde el widget.
     */
    public function run(): void
    {
        $ahora = now();

        $conversaciones = [
            ['id' => 13, 'token' => 'demo', 'estado' => 'abierta'],
            ['id' => 14, 'token' => 'demo-14', 'estado' => 'abierta'],
            ['id' => 15, 'token' => 'demo-15', 'estado' => 'abierta'],
        ];

        foreach ($conversaciones as $conversacion) {
            DB::table('conversacion')->insertOrIgnore([
                'id' => $conversacion['id'],
                'token' => $conversacion['token'],
                'faq_id' => null,
                'estado' => $conversacion['estado'],
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }

        if (DB::table('mensaje')->where('conversacion_id', 13)->doesntExist()) {
            DB::table('mensaje')->insert([
                [
                    'conversacion_id' => 13,
                    'emisor' => 'visitante',
                    'contenido' => 'No puedo entrar a Moodle desde ayer.',
                    'fecha_creacion' => $ahora,
                    'fecha_actualizacion' => $ahora,
                ],
                [
                    'conversacion_id' => 13,
                    'emisor' => 'bot',
                    'contenido' => 'Ingresa con tu correo institucional y la misma contraseña de tu cuenta. Si el problema continúa, puedes abrir un ticket.',
                    'fecha_creacion' => $ahora,
                    'fecha_actualizacion' => $ahora,
                ],
            ]);
        }
    }
}
