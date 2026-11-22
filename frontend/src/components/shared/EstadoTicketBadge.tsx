import { ESTADOS } from '@/config/tickets'
import type { EstadoTicket } from '@/types/ticket'
import { Chip } from '@/components/shared/Chip'
import type { ChipColor } from '@/components/shared/Chip'

const COLOR: Record<EstadoTicket, ChipColor> = {
  nuevo: 'slate',
  asignado: 'violet',
  pendiente: 'amber',
  en_proceso: 'sky',
  resuelto: 'emerald',
  cerrado: 'neutral',
}

interface EstadoTicketBadgeProps {
  estado: EstadoTicket
}

export function EstadoTicketBadge({ estado }: EstadoTicketBadgeProps) {
  return <Chip color={COLOR[estado]}>{ESTADOS[estado].etiqueta}</Chip>
}
