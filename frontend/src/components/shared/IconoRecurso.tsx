import type { LucideIcon } from 'lucide-react'

interface IconoRecursoProps {
  icono: LucideIcon
}

export function IconoRecurso({ icono: Icono }: IconoRecursoProps) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
      <Icono className="size-4 text-muted-foreground" />
    </span>
  )
}
