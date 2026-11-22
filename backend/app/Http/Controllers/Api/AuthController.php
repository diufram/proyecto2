<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegistroSolicitanteRequest;
use App\Http\Resources\UserResource;
use App\Models\Rol;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use RegistraBitacora;

    public function login(LoginRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $usuario = User::with('rol')->where('correo', $datos['correo'])->first();

        if (! $usuario || ! Hash::check($datos['contrasenia'], $usuario->contrasenia)) {
            $this->registrarBitacora(
                $request,
                $usuario,
                'login',
                'fallo',
                'Credenciales incorrectas.'
            );

            return response()->json([
                'message' => 'Correo o contraseña incorrectos.',
            ], 401);
        }

        if (! $usuario->activo) {
            $this->registrarBitacora(
                $request,
                $usuario,
                'login',
                'fallo',
                'La cuenta está desactivada.'
            );

            return response()->json([
                'message' => 'La cuenta está desactivada. Contacta al Director.',
            ], 403);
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

        return (new UserResource($usuario))->response();
    }

    public function registroSolicitante(RegistroSolicitanteRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $rol = Rol::where('nombre', $datos['rol'])->firstOrFail();

        $usuario = User::create([
            'rol_id' => $rol->id,
            'nombre' => $datos['nombre'],
            'apellido' => $datos['apellido'],
            'correo' => $datos['correo'],
            'contrasenia' => $datos['contrasenia'],
            'activo' => true,
        ])->setRelation('rol', $rol);

        Auth::login($usuario);
        $request->session()->regenerate();

        $this->registrarBitacora(
            $request,
            $usuario,
            'registro',
            'exito',
            'Registro de solicitante.'
        );

        return (new UserResource($usuario))->response()->setStatusCode(201);
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->loadMissing('rol'));
    }

    public function logout(Request $request): Response
    {
        $usuario = $request->user();

        $this->registrarBitacora(
            $request,
            $usuario,
            'logout',
            'exito',
            'Cierre de sesión.'
        );

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
