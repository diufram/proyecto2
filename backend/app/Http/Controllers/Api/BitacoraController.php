<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BitacoraResource;
use App\Http\Responses\Respuesta;
use App\Models\Bitacora;
use Illuminate\Http\JsonResponse;

class BitacoraController extends Controller
{
    public function listar(): JsonResponse
    {
        $registros = Bitacora::with('usuario')
            ->orderByDesc('fecha_creacion')
            ->orderByDesc('bitacora_id')
            ->get();

        return Respuesta::exito(BitacoraResource::collection($registros));
    }
}
