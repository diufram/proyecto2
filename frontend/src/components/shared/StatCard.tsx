import type { LucideIcon } from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface StatCardProps {
  titulo: string
  valor: string
  detalle?: string
  icono: LucideIcon
}

export function StatCard({
  titulo,
  valor,
  detalle,
  icono: Icono,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{titulo}</CardTitle>
        <Icono className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{valor}</p>
        {detalle && (
          <p className="text-xs text-muted-foreground">{detalle}</p>
        )}
      </CardContent>
    </Card>
  )
}
