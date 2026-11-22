<?php

namespace Database\Seeders;

use App\Models\User;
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
        $roles = DB::table('rol')->pluck('id', 'nombre');
        $contrasenia = Hash::make('password');

        $usuarios = [
            ['rol' => 'Director', 'nombre' => 'Director', 'apellido' => 'General', 'correo' => 'director@tecnoweb.org.bo'],
            ['rol' => 'Técnico', 'nombre' => 'Técnico', 'apellido' => 'Soporte', 'correo' => 'tecnico@tecnoweb.org.bo'],
            ['rol' => 'Docente', 'nombre' => 'Docente', 'apellido' => 'Prueba', 'correo' => 'docente@tecnoweb.org.bo'],
            ['rol' => 'Estudiante', 'nombre' => 'Estudiante', 'apellido' => 'Prueba', 'correo' => 'estudiante@tecnoweb.org.bo'],
        ];

        foreach ($usuarios as $datos) {
            User::firstOrCreate(
                ['correo' => $datos['correo']],
                [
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
