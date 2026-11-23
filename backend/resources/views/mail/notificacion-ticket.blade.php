<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <title>{{ $notificacion->titulo }}</title>
</head>
<body style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
    <h1 style="font-size: 18px;">{{ $notificacion->titulo }}</h1>

    <div style="white-space: pre-line;">{{ $notificacion->contenido }}</div>

    <p style="margin-top: 24px;">
        <a href="{{ $enlace }}">Abrir el ticket en el panel</a>
    </p>

    <p style="font-size: 12px; color: #6b7280;">
        Correo informativo, no responder.
    </p>
</body>
</html>
