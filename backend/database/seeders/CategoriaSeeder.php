<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CategoriaSeeder extends Seeder
{
    /**
     * Categorías iniciales de tickets.
     */
    public function run(): void
    {
        $ahora = now();

        $categorias = [
            ['nombre' => 'Acceso y contraseñas', 'descripcion' => 'Inicio de sesión, cuentas bloqueadas y recuperación de contraseña.'],
            ['nombre' => 'Moodle', 'descripcion' => 'Acceso a cursos, tareas, cuestionarios y recursos del aula virtual.'],
            ['nombre' => 'Correo institucional', 'descripcion' => 'Envío, recepción y configuración del correo de la institución.'],
            ['nombre' => 'Red y conectividad', 'descripcion' => 'WiFi, VPN y problemas de conexión.'],
            ['nombre' => 'Equipos y software', 'descripcion' => 'Hardware, instalación y funcionamiento de aplicaciones.'],
            ['nombre' => 'Otros', 'descripcion' => 'Solicitudes que no corresponden a otra categoría.'],
        ];

        foreach ($categorias as $categoria) {
            DB::table('categoria')->insertOrIgnore([
                'nombre' => $categoria['nombre'],
                'descripcion' => $categoria['descripcion'],
                'activo' => true,
                'fecha_creacion' => $ahora,
                'fecha_actualizacion' => $ahora,
            ]);
        }
    }
}
