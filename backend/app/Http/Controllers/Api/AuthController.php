<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\IniciarSesionRequest;
use App\Http\Requests\RegistroSolicitanteRequest;
use App\Http\Resources\UsuarioResource;
use App\Http\Responses\Respuesta;
use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use RegistraBitacora;

    public function iniciarSesion(IniciarSesionRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $usuario = Usuario::with('rol')->where('correo', $datos['correo'])->first();

        if (! $usuario || ! Hash::check($datos['contrasenia'], $usuario->contrasenia)) {
            return Respuesta::fallo('Correo o contraseña incorrectos.', 401);
        }

        if (! $usuario->activo) {
            return Respuesta::fallo('La cuenta está desactivada. Contacta al Director.', 403);
        }

        Auth::login($usuario);
        $request->session()->regenerate();

        $this->registrarBitacora(
            $request,
            $usuario,
            'login',
            'exito',
            'Inicio de sesión correcto.'
        );

        return Respuesta::exito(new UsuarioResource($usuario));
    }

    public function registrarSolicitante(RegistroSolicitanteRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $rol = Rol::where('nombre', $datos['rol'])->firstOrFail();

        $usuario = Usuario::create([
            'ci' => $datos['ci'],
            'rol_id' => $rol->getKey(),
            'nombre' => $datos['nombre'],
            'apellido' => $datos['apellido'],
            'correo' => $datos['correo'],
            'contrasenia' => $datos['contrasenia'],
            'activo' => true,
        ])->setRelation('rol', $rol);

        Auth::login($usuario);
        $request->session()->regenerate();

        return Respuesta::exito(new UsuarioResource($usuario), 201);
    }

    public function cerrarSesion(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Respuesta::exito(null);
    }
}
