import { Bot, Paperclip, UserRound, Wrench } from 'lucide-react'
import { EMISORES } from '@/config/tickets'
import type { MensajeTicket } from '@/types/ticket'
import { cn } from '@/lib/utils'
import { formatearFechaHora } from '@/utils/fechas'
import { Badge } from '@/components/ui/badge'

interface MensajeBurbujaProps {
  mensaje: MensajeTicket
  propio?: boolean
}

export function MensajeBurbuja({
  mensaje,
  propio = false,
}: MensajeBurbujaProps) {
  const Icono =
    mensaje.emisor === 'bot'
      ? Bot
      : mensaje.emisor === 'tecnico'
        ? Wrench
        : UserRound

  return (
    <div className={cn('flex gap-3', propio && 'flex-row-reverse')}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icono className="size-4" />
      </span>
      <div
        className={cn(
          'max-w-[80%] rounded-lg border p-3',
          propio ? 'bg-muted/60' : 'bg-background',
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-medium">
            {EMISORES[mensaje.emisor]}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatearFechaHora(mensaje.fecha_creacion)}
          </span>
        </div>
        <p className="mt-1 text-sm whitespace-pre-line">
          {mensaje.contenido}
        </p>
        {mensaje.adjunto && (
          <a
            href={mensaje.adjunto.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex"
          >
            <Badge variant="outline" className="gap-1 hover:bg-muted">
              <Paperclip className="size-3" />
              {mensaje.adjunto.nombre}
            </Badge>
          </a>
        )}
      </div>
    </div>
  )
}
