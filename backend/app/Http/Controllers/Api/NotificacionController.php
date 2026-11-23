<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificacionResource;
use App\Http\Responses\Respuesta;
use App\Models\Notificacion;
use Illuminate\Http\JsonResponse;

class NotificacionController extends Controller
{
    public function listar(): JsonResponse
    {
        return Respuesta::exito(NotificacionResource::collection(
            Notificacion::orderByDesc('fecha_creacion')
                ->orderByDesc('notificacion_id')
                ->get()
        ));
    }
}
