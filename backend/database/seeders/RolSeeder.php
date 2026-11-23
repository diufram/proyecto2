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

        $roles = [
            'Director' => 'Administra usuarios, conocimiento y reportes.',
            'Técnico' => 'Atiende los tickets asignados.',
            'Docente' => 'Solicita soporte técnico y académico.',
            'Estudiante' => 'Solicita soporte técnico y académico.',
        ];

        foreach ($roles as $nombre => $descripcion) {
            DB::table('rol')->insertOrIgnore([
                'nombre' => $nombre,
                'descripcion' => $descripcion,
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }
    }
}
