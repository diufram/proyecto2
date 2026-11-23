<?php

namespace Database\Seeders;

use App\Models\Usuario;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UsuarioSeeder extends Seeder
{
    /**
     * Usuarios de prueba, uno por rol. Contraseña: password.
     */
    public function run(): void
    {
        $roles = DB::table('rol')->pluck('rol_id', 'nombre');
        $contrasenia = Hash::make('password');

        $usuarios = [
            ['ci' => 100000001, 'rol' => 'Director', 'nombre' => 'Director', 'apellido' => 'General', 'correo' => 'director@tecnoweb.org.bo'],
            ['ci' => 100000002, 'rol' => 'Técnico', 'nombre' => 'Técnico', 'apellido' => 'Soporte', 'correo' => 'tecnico@tecnoweb.org.bo'],
            ['ci' => 100000003, 'rol' => 'Técnico', 'nombre' => 'Técnico', 'apellido' => 'Redes', 'correo' => 'tecnico2@tecnoweb.org.bo'],
            ['ci' => 100000004, 'rol' => 'Docente', 'nombre' => 'Docente', 'apellido' => 'Prueba', 'correo' => 'docente@tecnoweb.org.bo'],
            ['ci' => 100000005, 'rol' => 'Estudiante', 'nombre' => 'Estudiante', 'apellido' => 'Prueba', 'correo' => 'estudiante@tecnoweb.org.bo'],
            ['ci' => 100000006, 'rol' => 'Docente', 'nombre' => 'Evans', 'apellido' => 'Balcazar', 'correo' => 'evansbalcazar@uagrm.edu.bo'],
        ];

        foreach ($usuarios as $datos) {
            Usuario::firstOrCreate(
                ['correo' => $datos['correo']],
                [
                    'ci' => $datos['ci'],
                    'rol_id' => $roles[$datos['rol']],
                    'nombre' => $datos['nombre'],
                    'apellido' => $datos['apellido'],
                    'contrasenia' => $contrasenia,
                    'activo' => true,
                ]
            );
        }
    }
}
