<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>{{ $notificacion->titulo }}</title>
</head>
<body style="margin:0; padding:0; background-color:#eef2f7; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eef2f7;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; background-color:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #dbe3ee;">
                    <tr>
                        <td style="background-color:#1d4ed8; padding:24px 32px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td width="44" valign="middle">
                                        <span style="display:inline-block; width:40px; height:40px; line-height:40px; border-radius:12px; background-color:#ffffff; color:#1d4ed8; font-size:15px; font-weight:700; text-align:center;">MA</span>
                                    </td>
                                    <td valign="middle" style="padding-left:12px;">
                                        <div style="color:#ffffff; font-size:17px; font-weight:700; letter-spacing:0.2px;">Mesa de Ayuda</div>
                                        <div style="color:#c7d7fe; font-size:12px;">Soporte técnico y académico</div>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:32px;">
                            <p style="margin:0 0 8px; color:#64748b; font-size:11px; font-weight:600; letter-spacing:1.2px; text-transform:uppercase;">Actualización de ticket</p>
                            <h1 style="margin:0 0 20px; color:#0f172a; font-size:22px; line-height:1.35; font-weight:700;">{{ $notificacion->titulo }}</h1>

                            <div style="color:#334155; font-size:15px; line-height:1.7;">
                                {!! nl2br(e($notificacion->contenido)) !!}
                            </div>

                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0 8px;">
                                <tr>
                                    <td style="border-radius:10px; background-color:#1d4ed8;">
                                        <a href="{{ $enlace }}" style="display:inline-block; padding:12px 22px; color:#ffffff; font-size:14px; font-weight:600; text-decoration:none;">Ver ticket en el panel</a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:16px 0 0; color:#94a3b8; font-size:12px; line-height:1.6;">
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
