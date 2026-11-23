<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Responses\Respuesta;
use App\Models\Vista;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VistaController extends Controller
{
    public function contar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'pagina' => ['required', 'string', 'max:255'],
        ]);

        return Respuesta::exito([
            'pagina' => $datos['pagina'],
            'total' => Vista::where('pagina', $datos['pagina'])->count(),
        ]);
    }

    public function registrar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'pagina' => ['required', 'string', 'max:255'],
        ]);

        Vista::create([
            'pagina' => $datos['pagina'],
            'usuario_ci' => $request->user()?->getKey(),
            'ip' => $request->ip(),
        ]);

        return Respuesta::exito([
            'pagina' => $datos['pagina'],
            'total' => Vista::where('pagina', $datos['pagina'])->count(),
        ], 201);
    }
}
