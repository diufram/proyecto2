<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CrearMensajeWidgetRequest;
use App\Http\Resources\MensajeResource;
use App\Http\Responses\Respuesta;
use App\Models\Conversacion;
use App\Models\Faq;
use App\Support\ClienteIA;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class WidgetController extends Controller
{
    private const SIN_FAQS = 'No tengo información para responder esa consulta. Puedes abrir un ticket para que el equipo de soporte te ayude.';

    public function enviarMensaje(
        CrearMensajeWidgetRequest $request,
        ClienteIA $cliente
    ): JsonResponse {
        $datos = $request->validated();
        $conversacion = null;
        $token = null;

        if (isset($datos['conversacion_id'])) {
            $conversacion = Conversacion::find($datos['conversacion_id']);

            if (! $conversacion) {
                return Respuesta::fallo('Conversación no encontrada.', 404);
            }

            if (! hash_equals($conversacion->token_hash, hash('sha256', $datos['token']))) {
                return Respuesta::fallo('No autorizado para esta conversación.', 403);
            }

            if ($conversacion->estado !== 'abierta') {
                return Respuesta::fallo('La conversación no admite más mensajes.', 422);
            }
        } else {
            $token = Str::random(64);
        }

        $faqs = Faq::where('activo', true)->get(['faq_id', 'pregunta', 'respuesta']);
        $faqId = null;

        try {
            if ($faqs->isEmpty()) {
                $texto = self::SIN_FAQS;
            } else {
                $resultado = $cliente->responder($datos['contenido'], $faqs->all());
                $texto = $resultado['respuesta'];
                $faqId = $resultado['faq_id'];
            }
        } catch (Throwable $excepcion) {
            report($excepcion);

            return Respuesta::error('El asistente no está disponible. Intenta de nuevo o abre un ticket.', 502, 502);
        }

        [$conversacion, $mensaje, $respuesta] = DB::transaction(
            function () use ($conversacion, $token, $datos, $texto, $faqId) {
                $conversacion ??= Conversacion::create([
                    'token_hash' => hash('sha256', $token),
                    'estado' => 'abierta',
                    'faq_id' => $faqId,
                ]);

                if ($faqId !== null && $conversacion->faq_id !== $faqId) {
                    $conversacion->update(['faq_id' => $faqId]);
                }

                $mensaje = $conversacion->mensajes()->create([
                    'emisor' => 'visitante',
                    'contenido' => $datos['contenido'],
                ]);

                $respuesta = $conversacion->mensajes()->create([
                    'emisor' => 'bot',
                    'contenido' => $texto,
                ]);

                return [$conversacion, $mensaje, $respuesta];
            }
        );

        $cuerpo = [
            'conversacion_id' => $conversacion->getKey(),
            'estado' => $conversacion->estado,
            'mensaje' => new MensajeResource($mensaje),
            'respuesta' => new MensajeResource($respuesta),
        ];

        if ($token !== null) {
            $cuerpo['token'] = $token;
        }

        return Respuesta::exito($cuerpo, $token !== null ? 201 : 200);
    }
}
