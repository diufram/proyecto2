<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\RegistraBitacora;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTecnicoRequest;
use App\Http\Requests\UpdateUsuarioRequest;
use App\Http\Resources\UsuarioAdminResource;
use App\Models\Rol;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class UsuarioController extends Controller
{
    use RegistraBitacora;

    public function solicitantes(): AnonymousResourceCollection
    {
        return UsuarioAdminResource::collection(
            $this->porRoles(['Docente', 'Estudiante'])
        );
    }

    public function tecnicos(): AnonymousResourceCollection
    {
        return UsuarioAdminResource::collection(
            $this->porRoles(['Técnico'])
        );
    }

    public function show(User $usuario): UsuarioAdminResource
    {
        return new UsuarioAdminResource($usuario->loadMissing('rol'));
    }

    public function storeTecnico(StoreTecnicoRequest $request): JsonResponse
    {
        $datos = $request->validated();
        $rol = Rol::where('nombre', 'Técnico')->firstOrFail();

        $usuario = User::create([
            'rol_id' => $rol->id,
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

        return (new UsuarioAdminResource($usuario))->response()->setStatusCode(201);
    }

    public function update(UpdateUsuarioRequest $request, User $usuario): JsonResponse
    {
        $datos = $request->validated();
        $esPropioUsuario = $usuario->id === $request->user()->id;

        if ($esPropioUsuario && (int) $datos['rol_id'] !== $usuario->rol_id) {
            return response()->json([
                'message' => 'No puedes cambiar tu propio rol.',
            ], 422);
        }

        $usuario->update($datos);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'editar',
            'exito',
            "Usuario actualizado: {$usuario->correo}."
        );

        return (new UsuarioAdminResource($usuario->load('rol')))->response();
    }

    public function desactivar(Request $request, User $usuario): JsonResponse
    {
        if ($usuario->id === $request->user()->id) {
            return response()->json([
                'message' => 'No puedes desactivar tu propia cuenta.',
            ], 422);
        }

        $usuario->update(['activo' => false]);
        DB::table('sesion')->where('usuario_id', $usuario->id)->delete();

        $this->registrarBitacora(
            $request,
            $request->user(),
            'desactivar',
            'exito',
            "Usuario desactivado: {$usuario->correo}."
        );

        return (new UsuarioAdminResource($usuario->load('rol')))->response();
    }

    public function reactivar(Request $request, User $usuario): JsonResponse
    {
        $usuario->update(['activo' => true]);

        $this->registrarBitacora(
            $request,
            $request->user(),
            'reactivar',
            'exito',
            "Usuario reactivado: {$usuario->correo}."
        );

        return (new UsuarioAdminResource($usuario->load('rol')))->response();
    }

    private function porRoles(array $roles): Collection
    {
        return User::with('rol')
            ->whereHas('rol', fn ($consulta) => $consulta->whereIn('nombre', $roles))
            ->orderBy('nombre')
            ->orderBy('apellido')
            ->get();
    }
}
