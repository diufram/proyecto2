<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ActualizarConfiguracionRequest;
use App\Http\Resources\ConfiguracionResource;
use App\Http\Responses\Respuesta;
use App\Models\Configuracion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConfiguracionController extends Controller
{
    private const INICIALES = [
        'tema' => 'jovenes',
        'modo' => 'claro',
        'contraste' => 'normal',
        'tamano_fuente' => 100,
    ];

    public function ver(Request $request): JsonResponse
    {
        $configuracion = Configuracion::firstOrCreate(
            ['usuario_ci' => $request->user()->getKey()],
            self::INICIALES
        );

        return Respuesta::exito(new ConfiguracionResource($configuracion));
    }

    public function actualizar(ActualizarConfiguracionRequest $request): JsonResponse
    {
        $configuracion = Configuracion::updateOrCreate(
            ['usuario_ci' => $request->user()->getKey()],
            $request->validated()
        );

        return Respuesta::exito(new ConfiguracionResource($configuracion));
    }
}
