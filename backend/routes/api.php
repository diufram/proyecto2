<?php

use App\Http\Controllers\Api\AdjuntoController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\ConversacionController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\IndicadorController;
use App\Http\Controllers\Api\MensajeController;
use App\Http\Controllers\Api\NotificacionController;
use App\Http\Controllers\Api\ReporteController;
use App\Http\Controllers\Api\RolController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'service' => config('app.name'),
    'timestamp' => now()->toIso8601String(),
]));

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/registro-solicitante', [AuthController::class, 'registroSolicitante']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/categorias', [CategoriaController::class, 'index']);

    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/tickets/{ticket}', [TicketController::class, 'show']);
    Route::post('/tickets/{ticket}/mensajes', [MensajeController::class, 'store']);
    Route::post('/tickets/{ticket}/adjuntos', [AdjuntoController::class, 'store']);
    Route::patch('/tickets/{ticket}/resolver', [TicketController::class, 'resolver']);
    Route::patch('/tickets/{ticket}/cerrar', [TicketController::class, 'cerrar']);

    Route::middleware('rol:Docente,Estudiante')->group(function () {
        Route::post('/tickets', [TicketController::class, 'store']);
    });

    Route::middleware('rol:Director,Técnico')->group(function () {
        Route::get('/conversaciones', [ConversacionController::class, 'index']);
        Route::get('/conversaciones/{conversacion}', [ConversacionController::class, 'show']);
    });

    Route::middleware('rol:Director')->group(function () {
        Route::patch('/tickets/{ticket}/asignar', [TicketController::class, 'asignar']);

        Route::get('/solicitantes', [UsuarioController::class, 'solicitantes']);
        Route::get('/tecnicos', [UsuarioController::class, 'tecnicos']);
        Route::post('/tecnicos', [UsuarioController::class, 'storeTecnico']);
        Route::get('/roles', [RolController::class, 'index']);
        Route::get('/usuarios/{usuario}', [UsuarioController::class, 'show']);
        Route::patch('/usuarios/{usuario}', [UsuarioController::class, 'update']);
        Route::patch('/usuarios/{usuario}/desactivar', [UsuarioController::class, 'desactivar']);
        Route::patch('/usuarios/{usuario}/reactivar', [UsuarioController::class, 'reactivar']);

        Route::get('/faqs', [FaqController::class, 'index']);
        Route::post('/faqs', [FaqController::class, 'store']);
        Route::patch('/faqs/{faq}', [FaqController::class, 'update']);
        Route::patch('/faqs/{faq}/desactivar', [FaqController::class, 'desactivar']);
        Route::patch('/faqs/{faq}/reactivar', [FaqController::class, 'reactivar']);

        Route::get('/notificaciones', [NotificacionController::class, 'index']);

        Route::get('/indicadores/frt', [IndicadorController::class, 'frt']);
        Route::get('/indicadores/mttr', [IndicadorController::class, 'mttr']);

        Route::get('/reportes/tickets', [ReporteController::class, 'tickets']);
        Route::get('/reportes/bot', [ReporteController::class, 'bot']);

        Route::post('/categorias', [CategoriaController::class, 'store']);
        Route::patch('/categorias/{categoria}', [CategoriaController::class, 'update']);
        Route::patch('/categorias/{categoria}/desactivar', [CategoriaController::class, 'desactivar']);
        Route::patch('/categorias/{categoria}/reactivar', [CategoriaController::class, 'reactivar']);
    });
});
