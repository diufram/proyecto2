<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\RolResource;
use App\Http\Responses\Respuesta;
use App\Models\Rol;
use Illuminate\Http\JsonResponse;

class RolController extends Controller
{
    public function listar(): JsonResponse
    {
        return Respuesta::exito(RolResource::collection(Rol::orderBy('rol_id')->get()));
    }
}
