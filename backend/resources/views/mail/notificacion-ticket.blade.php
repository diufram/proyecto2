<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>{{ $notificacion->titulo }}</title>
</head>
<body style="margin:0; padding:0; background-color:#eef2f7; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
        {{ \Illuminate\Support\Str::limit(strip_tags($notificacion->contenido), 120) }}
    </div>

    @php
        $colores = [
            'nuevo' => ['#e0f2fe', '#0369a1'],
            'asignado' => ['#ede9fe', '#6d28d9'],
            'pendiente' => ['#fef3c7', '#b45309'],
            'en_proceso' => ['#dbeafe', '#1d4ed8'],
            'resuelto' => ['#d1fae5', '#047857'],
            'cerrado' => ['#e2e8f0', '#475569'],
        ];
        [$estadoFondo, $estadoTexto] = $colores[$ticket?->estado] ?? ['#e2e8f0', '#475569'];
    @endphp

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eef2f7;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; background-color:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #dbe3ee;">

                    <tr>
                        <td style="background-color:#1d4ed8; padding:22px 28px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td width="44" valign="middle">
                                        <span style="display:inline-block; width:40px; height:40px; line-height:40px; border-radius:12px; background-color:#ffffff; color:#1d4ed8; font-size:15px; font-weight:700; text-align:center;">MA</span>
                                    </td>
                                    <td valign="middle" style="padding-left:12px;">
                                        <div style="color:#ffffff; font-size:17px; font-weight:700; letter-spacing:0.2px;">Mesa de Ayuda</div>
                                        <div style="color:#c7d7fe; font-size:12px;">Soporte técnico y académico</div>
                                    </td>
                                    @if ($ticket)
                                        <td align="right" valign="middle">
                                            <span style="display:inline-block; padding:5px 12px; border-radius:999px; background-color:rgba(255,255,255,0.16); color:#ffffff; font-size:12px; font-weight:600;">Ticket #{{ $ticket->getKey() }}</span>
                                        </td>
                                    @endif
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:32px 32px 28px;">
                            <p style="margin:0 0 6px; color:#64748b; font-size:11px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase;">Actualización de ticket</p>
                            <h1 style="margin:0 0 20px; color:#0f172a; font-size:22px; line-height:1.35; font-weight:700;">{{ $evento }}</h1>

                            @if ($ticket?->solicitante)
                                <p style="margin:0 0 12px; color:#334155; font-size:15px; line-height:1.7;">Hola, {{ $ticket->solicitante->nombre }}:</p>
                            @endif

                            <div style="color:#334155; font-size:15px; line-height:1.7;">
                                {!! nl2br(e($notificacion->contenido)) !!}
                            </div>

                            @if ($ticket)
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 0; background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px;">
                                    <tr>
                                        <td style="padding:16px 18px;">
                                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                                <tr>
                                                    <td width="96" valign="top" style="padding:5px 0; color:#64748b; font-size:12px;">Ticket</td>
                                                    <td valign="top" style="padding:5px 0; color:#0f172a; font-size:14px; font-weight:600;">#{{ $ticket->getKey() }} · {{ $ticket->titulo }}</td>
                                                </tr>
                                                @if ($ticket->categoria)
                                                    <tr>
                                                        <td width="96" valign="top" style="padding:5px 0; color:#64748b; font-size:12px;">Categoría</td>
                                                        <td valign="top" style="padding:5px 0; color:#0f172a; font-size:14px;">{{ $ticket->categoria->nombre }}</td>
                                                    </tr>
                                                @endif
                                                <tr>
                                                    <td width="96" valign="top" style="padding:5px 0; color:#64748b; font-size:12px;">Estado</td>
                                                    <td valign="top" style="padding:5px 0;">
                                                        <span style="display:inline-block; padding:3px 10px; border-radius:999px; background-color:{{ $estadoFondo }}; color:{{ $estadoTexto }}; font-size:12px; font-weight:600;">{{ $estado }}</span>
                                                    </td>
                                                </tr>
                                                @if ($ticket->tecnico)
                                                    <tr>
                                                        <td width="96" valign="top" style="padding:5px 0; color:#64748b; font-size:12px;">Técnico</td>
                                                        <td valign="top" style="padding:5px 0; color:#0f172a; font-size:14px;">{{ $ticket->tecnico->nombre }} {{ $ticket->tecnico->apellido }}</td>
                                                    </tr>
                                                @endif
                                            </table>
                                        </td>
                                    </tr>
                                </table>
                            @endif

                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:26px 0 0;">
                                <tr>
                                    <td style="border-radius:10px; background-color:#1d4ed8;">
                                        <a href="{{ $enlace }}" style="display:inline-block; padding:12px 24px; color:#ffffff; font-size:14px; font-weight:600; text-decoration:none;">Ver ticket en el panel</a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:18px 0 0; color:#94a3b8; font-size:12px; line-height:1.6;">
                                Si el botón no funciona, copia este enlace:<br>
                                <a href="{{ $enlace }}" style="color:#1d4ed8; word-break:break-all;">{{ $enlace }}</a>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:20px 32px; background-color:#f8fafc; border-top:1px solid #e2e8f0;">
                            <p style="margin:0; color:#64748b; font-size:12px; line-height:1.6;">
                                Correo informativo, no responder. Recibes este mensaje porque tienes un ticket en la Mesa de Ayuda.
                            </p>
                            <p style="margin:8px 0 0; color:#94a3b8; font-size:11px;">
                                © {{ date('Y') }} Tecnoweb · Universidad Autónoma Gabriel René Moreno
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
