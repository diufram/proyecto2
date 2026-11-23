import type { NombreRol } from '@/types/usuario'
import { Chip } from '@/components/shared/Chip'
import type { ChipColor } from '@/components/shared/Chip'

const COLOR: Record<NombreRol, ChipColor> = {
  Director: 'violet',
  Técnico: 'sky',
  Docente: 'emerald',
  Estudiante: 'amber',
}

interface RolBadgeProps {
  rol: NombreRol
  className?: string
}

export function RolBadge({ rol, className }: RolBadgeProps) {
  return (
    <Chip color={COLOR[rol]} className={className}>
      {rol}
    </Chip>
  )
}
