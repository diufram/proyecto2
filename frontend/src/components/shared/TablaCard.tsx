import type { ReactNode } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface TablaCardProps {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  children: ReactNode
}

export function TablaCard({
  titulo,
  descripcion,
  acciones,
  children,
}: TablaCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{titulo}</CardTitle>
            {descripcion && <CardDescription>{descripcion}</CardDescription>}
          </div>
          {acciones && <div className="flex items-center gap-2">{acciones}</div>}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
