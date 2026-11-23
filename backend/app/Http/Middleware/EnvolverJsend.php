<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnvolverJsend
{
    public function handle(Request $request, Closure $next): Response
    {
        $respuesta = $next($request);

        if (! $respuesta instanceof JsonResponse) {
            return $respuesta;
        }

        $datos = $respuesta->getData(true);

        if (
            is_array($datos)
            && in_array($datos['status'] ?? null, ['success', 'fail', 'error'], true)
        ) {
            return $respuesta;
        }

        $estado = $respuesta->getStatusCode();

        if ($estado >= 200 && $estado < 300) {
            $respuesta->setData([
                'status' => 'success',
                'data' => $datos,
            ]);

            return $respuesta;
        }

        if ($estado >= 400 && $estado < 500) {
            $contenido = is_array($datos) && isset($datos['errors'])
                ? $datos['errors']
                : ($datos['message'] ?? $datos);

            $respuesta->setData([
                'status' => 'fail',
                'data' => $contenido,
            ]);

            return $respuesta;
        }

        $mensaje = is_array($datos)
            ? ($datos['message'] ?? 'Error interno del servidor.')
            : 'Error interno del servidor.';

        $respuesta->setData([
            'status' => 'error',
            'message' => $mensaje,
            'code' => $estado,
        ]);

        return $respuesta;
    }
}
