<?php

use App\Http\Middleware\EnsureRol;
use App\Http\Middleware\EnvolverJsend;
use App\Http\Responses\Respuesta;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi();

        $middleware->api(append: [
            EnvolverJsend::class,
        ]);

        $middleware->alias([
            'rol' => EnsureRol::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $esApi = fn (Request $request): bool => $request->is('api/*') || $request->expectsJson();

        $exceptions->shouldRenderJsonWhen($esApi);

        $exceptions->render(function (ValidationException $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::fallo($e->errors(), $e->status);
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::fallo('No autenticado.', 401);
        });

        $exceptions->render(function (ThrottleRequestsException $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::fallo('Demasiadas solicitudes. Intenta más tarde.', 429);
        });

        $exceptions->render(function (AuthorizationException|AccessDeniedHttpException $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::fallo('No tienes permiso para esta acción.', 403);
        });

        $exceptions->render(function (ModelNotFoundException|NotFoundHttpException $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::fallo('Recurso no encontrado.', 404);
        });

        $exceptions->render(function (HttpExceptionInterface $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            $estado = $e->getStatusCode();
            $mensaje = $e->getMessage() ?: 'La solicitud no pudo procesarse.';

            return $estado >= 500
                ? Respuesta::error('Error interno del servidor.', $estado, $estado)
                : Respuesta::fallo($mensaje, $estado);
        });

        $exceptions->render(function (Throwable $e, Request $request) use ($esApi) {
            if (! $esApi($request)) {
                return null;
            }

            return Respuesta::error('Error interno del servidor.', 500, 500);
        });
    })->create();
