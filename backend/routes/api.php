<?php

use App\Http\Controllers\Api\AdjuntoController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BitacoraController;
use App\Http\Controllers\Api\BusquedaController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\ConfiguracionController;
use App\Http\Controllers\Api\ConversacionController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\FaqController;
use App\Http\Controllers\Api\IndicadorController;
use App\Http\Controllers\Api\MensajeController;
use App\Http\Controllers\Api\NotificacionController;
use App\Http\Controllers\Api\ReporteController;
use App\Http\Controllers\Api\RolController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\UsuarioController;
use App\Http\Controllers\Api\VistaController;
use App\Http\Controllers\Api\WidgetController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'service' => config('app.name'),
    'timestamp' => now()->toIso8601String(),
]));

Route::middleware('throttle:10,1')->group(function () {
    Route::post('/login', [AuthController::class, 'iniciarSesion']);
    Route::post('/registro-solicitante', [AuthController::class, 'registrarSolicitante']);
});

Route::middleware('throttle:20,1')
    ->post('/widget/mensajes', [WidgetController::class, 'enviarMensaje']);

Route::middleware('throttle:60,1')->group(function () {
    Route::get('/vistas', [VistaController::class, 'contar']);
    Route::post('/vistas', [VistaController::class, 'registrar']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'cerrarSesion']);
    Route::get('/categorias', [CategoriaController::class, 'listar']);

    Route::get('/dashboard', [DashboardController::class, 'ver']);
    Route::get('/buscar', [BusquedaController::class, 'buscar']);

    Route::get('/configuracion', [ConfiguracionController::class, 'ver']);
    Route::patch('/configuracion', [ConfiguracionController::class, 'actualizar']);

    Route::get('/tickets', [TicketController::class, 'listar']);
    Route::get('/tickets/{ticket}', [TicketController::class, 'ver']);
    Route::post('/tickets/{ticket}/mensajes', [MensajeController::class, 'crear']);
    Route::post('/tickets/{ticket}/adjuntos', [AdjuntoController::class, 'crear']);
    Route::patch('/tickets/{ticket}/resolver', [TicketController::class, 'resolver']);
    Route::patch('/tickets/{ticket}/cerrar', [TicketController::class, 'cerrar']);

    Route::middleware('rol:Docente,Estudiante')->group(function () {
        Route::post('/tickets', [TicketController::class, 'crear']);
    });

    Route::middleware('rol:Director,Técnico')->group(function () {
        Route::get('/conversaciones', [ConversacionController::class, 'listar']);
        Route::get('/conversaciones/{conversacion}', [ConversacionController::class, 'ver']);
    });

    Route::middleware('rol:Director')->group(function () {
        Route::patch('/tickets/{ticket}/asignar', [TicketController::class, 'asignar']);

        Route::get('/solicitantes', [UsuarioController::class, 'solicitantes']);
        Route::get('/tecnicos', [UsuarioController::class, 'tecnicos']);
        Route::post('/tecnicos', [UsuarioController::class, 'crearTecnico']);
        Route::get('/roles', [RolController::class, 'listar']);
        Route::get('/usuarios/{usuario}', [UsuarioController::class, 'ver']);
        Route::patch('/usuarios/{usuario}', [UsuarioController::class, 'actualizar']);
        Route::patch('/usuarios/{usuario}/desactivar', [UsuarioController::class, 'desactivar']);
        Route::patch('/usuarios/{usuario}/reactivar', [UsuarioController::class, 'reactivar']);

        Route::get('/faqs', [FaqController::class, 'listar']);
        Route::post('/faqs', [FaqController::class, 'crear']);
        Route::patch('/faqs/{faq}', [FaqController::class, 'actualizar']);
        Route::patch('/faqs/{faq}/desactivar', [FaqController::class, 'desactivar']);
        Route::patch('/faqs/{faq}/reactivar', [FaqController::class, 'reactivar']);

        Route::get('/notificaciones', [NotificacionController::class, 'listar']);

        Route::get('/bitacora', [BitacoraController::class, 'listar']);

        Route::get('/indicadores/frt', [IndicadorController::class, 'frt']);
        Route::get('/indicadores/mttr', [IndicadorController::class, 'mttr']);

        Route::get('/reportes/tickets', [ReporteController::class, 'reporteTickets']);
        Route::get('/reportes/bot', [ReporteController::class, 'reporteBot']);

        Route::post('/categorias', [CategoriaController::class, 'crear']);
        Route::patch('/categorias/{categoria}', [CategoriaController::class, 'actualizar']);
        Route::patch('/categorias/{categoria}/desactivar', [CategoriaController::class, 'desactivar']);
        Route::patch('/categorias/{categoria}/reactivar', [CategoriaController::class, 'reactivar']);
    });
});
