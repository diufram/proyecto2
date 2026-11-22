import { Info } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { ThemePreview } from '@/components/shared/ThemePreview'
import { ThemeSettings } from '@/components/shared/ThemeSettings'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Configuración"
        descripcion="Tema, modo, tamaño de fuente y contraste. Los cambios se aplican al instante."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Apariencia y accesibilidad</CardTitle>
            <CardDescription>
              Ajusta la experiencia visual del panel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ThemeSettings />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <ThemePreview />
          <Card>
            <CardContent className="flex gap-2 pt-6 text-xs text-muted-foreground">
              <Info className="size-4 shrink-0" />
              <p>
                Las preferencias se guardan en este navegador. Al iniciar
                sesión se podrán sincronizar con tu cuenta.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
