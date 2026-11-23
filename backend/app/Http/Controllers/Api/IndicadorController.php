<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\CalculaIndicadores;
use App\Http\Controllers\Controller;
use App\Http\Responses\Respuesta;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;

class IndicadorController extends Controller
{
    use CalculaIndicadores;

    public function frt(): JsonResponse
    {
        $tickets = Ticket::with('conversacion')->get();

        return Respuesta::exito($this->datosFrt($tickets));
    }

    public function mttr(): JsonResponse
    {
        return Respuesta::exito($this->datosMttr(Ticket::all()));
    }
}
