import type {
  EmisorMensaje,
  EstadoTicket,
} from '@/types/ticket'

export const ESTADOS: Record<
  EstadoTicket,
  { etiqueta: string; variante: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  nuevo: { etiqueta: 'Nuevo', variante: 'secondary' },
  asignado: { etiqueta: 'Asignado', variante: 'outline' },
  pendiente: { etiqueta: 'Pendiente', variante: 'secondary' },
  en_proceso: { etiqueta: 'En proceso', variante: 'default' },
  resuelto: { etiqueta: 'Resuelto', variante: 'default' },
  cerrado: { etiqueta: 'Cerrado', variante: 'outline' },
}

export const EMISORES: Record<EmisorMensaje, string> = {
  visitante: 'Visitante',
  bot: 'Bot',
  docente: 'Solicitante',
  estudiante: 'Solicitante',
  tecnico: 'Soporte',
}
