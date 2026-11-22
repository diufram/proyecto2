<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PreferenciaUsuarioSeeder extends Seeder
{
    /**
     * Preferencias visuales por defecto para cada usuario.
     */
    public function run(): void
    {
        $ahora = now();

        $usuarios = DB::table('usuario')->pluck('id');

        foreach ($usuarios as $usuarioId) {
            DB::table('preferencia_usuario')->insertOrIgnore([
                'usuario_id' => $usuarioId,
                'tema' => 'jovenes',
                'modo' => 'auto',
                'tamano_fuente' => 100,
                'contraste' => 'normal',
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }
    }
}
