import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'

interface EmptyStateProps {
  titulo: string
  descripcion: string
  icono?: LucideIcon
}

export function EmptyState({
  titulo,
  descripcion,
  icono: Icono = Inbox,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center">
      <Icono className="size-6 text-muted-foreground" />
      <p className="text-sm font-medium">{titulo}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{descripcion}</p>
    </div>
  )
}
