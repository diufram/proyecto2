<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RolSeeder extends Seeder
{
    /**
     * Roles del sistema.
     */
    public function run(): void
    {
        $ahora = now();

        foreach (['Director', 'Técnico', 'Docente', 'Estudiante'] as $nombre) {
            DB::table('rol')->insertOrIgnore([
                'nombre' => $nombre,
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }
    }
}
