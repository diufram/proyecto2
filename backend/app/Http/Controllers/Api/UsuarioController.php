<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\ActualizarUsuarioRequest;
use App\Http\Requests\CrearTecnicoRequest;
use App\Http\Resources\UsuarioResource;
use App\Http\Responses\Respuesta;
use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UsuarioController extends Controller
{
    use RegistraBitacora;

    public function solicitantes(): JsonResponse
    {
        return Respuesta::exito(UsuarioResource::collection(
            $this->porRoles(['Docente', 'Estudiante'])
        ));
    }

    public function tecnicos(): JsonResponse
    {
        return Respuesta::exito(UsuarioResource::collection(
            $this->porRoles(['Técnico'])
        ));
    }

    public function ver(Usuario $usuario): JsonResponse
    {
        return Respuesta::exito(new UsuarioResource($usuario->loadMissing('rol')));
    }

    public function crearTecnico(CrearTecnicoRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $rol = Rol::where('nombre', 'Técnico')->firstOrFail();

        $usuario = Usuario::create([
            'ci' => $datos['ci'],
            'rol_id' => $rol->getKey(),
            'nombre' => $datos['nombre'],
            'apellido' => $datos['apellido'],
            'correo' => $datos['correo'],
            'contrasenia' => $datos['contrasenia'],
            'activo' => true,
        ])->setRelation('rol', $rol);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'crear',
            'exito',
            "Técnico registrado: {$usuario->correo}."
        );

        return Respuesta::exito(new UsuarioResource($usuario), 201);
    }

    public function actualizar(ActualizarUsuarioRequest $request, Usuario $usuario): JsonResponse
    {
        $datos = $request->validated();
        $esPropioUsuario = $usuario->getKey() === $request->user()->getKey();

        if ($esPropioUsuario && (int) $datos['rol_id'] !== $usuario->rol_id) {
            return Respuesta::fallo('No puedes cambiar tu propio rol.', 422);
        }

        $usuario->update([
            'nombre' => $datos['nombre'],
            'apellido' => $datos['apellido'],
            'correo' => $datos['correo'],
            'rol_id' => $datos['rol_id'],
        ]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'editar',
            'exito',
            "Usuario actualizado: {$usuario->correo}."
        );

        return Respuesta::exito(new UsuarioResource($usuario->load('rol')));
    }

    public function desactivar(Request $request, Usuario $usuario): JsonResponse
    {
        if ($usuario->getKey() === $request->user()->getKey()) {
            return Respuesta::fallo('No puedes desactivar tu propia cuenta.', 422);
        }

        $usuario->update(['activo' => false]);
        DB::table('sesion')->where('usuario_ci', $usuario->getKey())->delete();

        $this->registrarBitacora(
            $request,
            $request->user(),
            'desactivar',
            'exito',
            "Usuario desactivado: {$usuario->correo}."
        );

        return Respuesta::exito(new UsuarioResource($usuario->load('rol')));
    }

    public function reactivar(Request $request, Usuario $usuario): JsonResponse
    {
        $usuario->update(['activo' => true]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'reactivar',
            'exito',
            "Usuario reactivado: {$usuario->correo}."
        );

        return Respuesta::exito(new UsuarioResource($usuario->load('rol')));
    }

    private function porRoles(array $roles): Collection
    {
        return Usuario::with('rol')
            ->whereHas('rol', fn ($consulta) => $consulta->whereIn('nombre', $roles))
            ->orderBy('nombre')
            ->orderBy('apellido')
            ->get();
    }
}
