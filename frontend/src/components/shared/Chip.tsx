import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ChipColor =
  | 'neutral'
  | 'violet'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'red'
  | 'slate'

const PUNTO: Record<ChipColor, string> = {
  neutral: 'bg-muted-foreground/50',
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  slate: 'bg-slate-400',
}

interface ChipProps {
  children: ReactNode
  color?: ChipColor
  conPunto?: boolean
  className?: string
}

export function Chip({
  children,
  color = 'neutral',
  conPunto = true,
  className,
}: ChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-foreground',
        className,
      )}
    >
      {conPunto && (
        <span
          className={cn('size-1.5 rounded-full', PUNTO[color])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
