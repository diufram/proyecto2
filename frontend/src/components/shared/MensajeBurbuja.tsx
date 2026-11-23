import { Bot, Paperclip, UserRound, Wrench } from 'lucide-react'
import { EMISORES } from '@/config/tickets'
import type { MensajeTicket } from '@/types/ticket'
import { cn } from '@/lib/utils'
import { formatearFechaHora } from '@/utils/fechas'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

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
          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                className="mt-2 inline-flex rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label={`Ver imagen ${mensaje.adjunto.nombre}`}
              >
                <Badge
                  variant="outline"
                  className="cursor-pointer gap-1 hover:bg-muted"
                >
                  <Paperclip className="size-3" />
                  {mensaje.adjunto.nombre}
                </Badge>
              </button>
            </DialogTrigger>
            <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-4xl">
              <DialogHeader className="flex-row items-center gap-3 border-b px-4 py-3 pr-12">
                <DialogTitle className="min-w-0 truncate text-sm font-medium">
                  {mensaje.adjunto.nombre}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Vista previa de la imagen adjunta.
                </DialogDescription>
                <a
                  href={mensaje.adjunto.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto shrink-0 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                  Abrir original
                </a>
              </DialogHeader>
              <div className="flex max-h-[75vh] items-center justify-center bg-muted/30 p-2">
                <img
                  src={mensaje.adjunto.url}
                  alt={mensaje.adjunto.nombre}
                  className="max-h-[70vh] w-auto max-w-full rounded-md object-contain"
                />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
