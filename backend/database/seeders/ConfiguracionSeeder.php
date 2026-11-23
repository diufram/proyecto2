<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ConfiguracionSeeder extends Seeder
{
    /**
     * Configuraciones visuales de prueba, distintas por usuario.
     */
    public function run(): void
    {
        $ahora = now();

        $configuraciones = [
            'director@tecnoweb.org.bo' => ['jovenes', 'claro', 'normal', 100],
            'tecnico@tecnoweb.org.bo' => ['adultos', 'claro', 'normal', 110],
            'tecnico2@tecnoweb.org.bo' => ['adultos', 'oscuro', 'alto', 120],
            'docente@tecnoweb.org.bo' => ['ninos', 'claro', 'normal', 110],
            'estudiante@tecnoweb.org.bo' => ['jovenes', 'oscuro', 'normal', 100],
            'evansbalcazar@uagrm.edu.bo' => ['adultos', 'claro', 'normal', 100],
        ];

        $usuarios = DB::table('usuario')->get(['ci', 'correo']);

        foreach ($usuarios as $usuario) {
            [$tema, $modo, $contraste, $fuente] = $configuraciones[$usuario->correo]
                ?? ['jovenes', 'claro', 'normal', 100];

            DB::table('configuracion')->updateOrInsert(
                ['usuario_ci' => $usuario->ci],
                [
                    'tema' => $tema,
                    'modo' => $modo,
                    'contraste' => $contraste,
                    'tamano_fuente' => $fuente,
                    'fecha_creacion' => $ahora,
                    'fecha_actualizacion' => $ahora,
                ],
            );
        }
    }
}
