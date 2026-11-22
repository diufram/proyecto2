import { ESTADOS_CONVERSACION } from '@/config/conversaciones'
import type { EstadoConversacion } from '@/types/conversacion'
import { Chip } from '@/components/shared/Chip'
import type { ChipColor } from '@/components/shared/Chip'

const COLOR: Record<EstadoConversacion, ChipColor> = {
  abierta: 'sky',
  resuelta: 'emerald',
  escalada: 'amber',
}

interface EstadoConversacionBadgeProps {
  estado: EstadoConversacion
}

export function EstadoConversacionBadge({
  estado,
}: EstadoConversacionBadgeProps) {
  return (
    <Chip color={COLOR[estado]}>{ESTADOS_CONVERSACION[estado].etiqueta}</Chip>
  )
}
