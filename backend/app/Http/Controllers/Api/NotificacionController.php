<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificacionResource;
use App\Models\Notificacion;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class NotificacionController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return NotificacionResource::collection(
            Notificacion::orderByDesc('fecha_creacion')
                ->orderByDesc('id')
                ->get()
        );
    }
}
