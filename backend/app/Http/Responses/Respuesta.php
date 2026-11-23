<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;

class Respuesta
{
    public static function exito(mixed $datos = null, int $estado = 200): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $datos,
        ], $estado);
    }

    /**
     * @param  array<string, array<int, string>>|string  $datos
     */
    public static function fallo(array|string $datos, int $estado = 422): JsonResponse
    {
        return response()->json([
            'status' => 'fail',
            'data' => $datos,
        ], $estado);
    }

    public static function error(
        string $mensaje,
        int $estado = 500,
        ?int $codigo = null
    ): JsonResponse {
        $cuerpo = [
            'status' => 'error',
            'message' => $mensaje,
        ];

        if ($codigo !== null) {
            $cuerpo['code'] = $codigo;
        }

        return response()->json($cuerpo, $estado);
    }
}
