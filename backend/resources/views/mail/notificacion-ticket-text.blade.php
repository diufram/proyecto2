{{ $evento }} — Ticket #{{ $ticket?->getKey() }}

@if ($ticket?->solicitante)
Hola, {{ $ticket->solicitante->nombre }}:
@endif

{{ $notificacion->contenido }}

@if ($ticket)
Ticket: #{{ $ticket->getKey() }} · {{ $ticket->titulo }}
@if ($ticket->categoria)
Categoría: {{ $ticket->categoria->nombre }}
@endif
Estado: {{ $estado }}
@if ($ticket->tecnico)
Técnico: {{ $ticket->tecnico->nombre }} {{ $ticket->tecnico->apellido }}
@endif
@endif

Ver ticket en el panel: {{ $enlace }}

Correo informativo, no responder.
© {{ date('Y') }} Tecnoweb · Universidad Autónoma Gabriel René Moreno
