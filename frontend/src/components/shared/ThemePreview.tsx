import { CalendarDays } from 'lucide-react'
import { useThemeStore } from '@/stores/themeStore'
import { Chip } from '@/components/shared/Chip'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export function ThemePreview() {
  const tema = useThemeStore((state) => state.tema)
  const modo = useThemeStore((state) => state.modo)
  const contraste = useThemeStore((state) => state.contraste)
  const fuente = useThemeStore((state) => state.fuente)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vista previa</CardTitle>
        <CardDescription>
          Así se ve el panel con tu configuración actual.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border bg-card p-4 text-card-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <Chip color="sky">Nuevo</Chip>
            <Chip color="emerald">Resuelto</Chip>
          </div>
          <p className="mt-3 text-lg font-semibold">Título de ejemplo</p>
          <p className="text-sm text-muted-foreground">
            Texto de apoyo para previsualizar el tema y el contraste.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="sm">Botón principal</Button>
            <Button size="sm" variant="outline">
              Secundario
            </Button>
          </div>
          <Separator className="my-4" />
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="size-3" />
            10 nov 2026 · 09:30
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-md border p-2">
            <p className="text-muted-foreground">Tema</p>
            <p className="font-medium capitalize">{tema}</p>
          </div>
          <div className="rounded-md border p-2">
            <p className="text-muted-foreground">Modo</p>
            <p className="font-medium capitalize">{modo}</p>
          </div>
          <div className="rounded-md border p-2">
            <p className="text-muted-foreground">Fuente</p>
            <p className="font-medium">{fuente} %</p>
          </div>
          <div className="rounded-md border p-2">
            <p className="text-muted-foreground">Contraste</p>
            <p className="font-medium capitalize">{contraste}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
