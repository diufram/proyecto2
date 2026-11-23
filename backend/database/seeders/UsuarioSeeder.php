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
            ['ci' => 100000001, 'rol' => 'Director', 'nombre' => 'Alejandro', 'apellido' => 'Vargas', 'correo' => 'director@tecnoweb.org.bo'],
            ['ci' => 100000002, 'rol' => 'Técnico', 'nombre' => 'Carlos', 'apellido' => 'Mamani', 'correo' => 'tecnico@tecnoweb.org.bo'],
            ['ci' => 100000003, 'rol' => 'Técnico', 'nombre' => 'Luis', 'apellido' => 'Quispe', 'correo' => 'tecnico2@tecnoweb.org.bo'],
            ['ci' => 100000004, 'rol' => 'Docente', 'nombre' => 'Yeferson', 'apellido' => 'Huarachi', 'correo' => 'docente@tecnoweb.org.bo'],
            ['ci' => 100000006, 'rol' => 'Docente', 'nombre' => 'Evans', 'apellido' => 'Balcazar', 'correo' => 'evansbalcazar@uagrm.edu.bo'],
            ['ci' => 100000007, 'rol' => 'Estudiante', 'nombre' => 'Matias', 'apellido' => 'Franco', 'correo' => 'diufram007@gmail.com'],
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
