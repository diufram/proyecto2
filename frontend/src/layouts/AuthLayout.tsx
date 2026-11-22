import { Outlet } from 'react-router-dom'
import { LifeBuoy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2">
          <LifeBuoy className="size-6" />
          <span className="text-lg font-semibold">Mesa de ayuda</span>
        </div>
        <div className="space-y-4">
          <Badge variant="secondary">Tecnoweb</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">
            Soporte académico en un solo lugar
          </h1>
          <p className="max-w-md text-sm text-primary-foreground/80">
            Gestiona tickets, conversaciones con el bot, indicadores y reportes
            desde el panel.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">
          © 2026 Tecnoweb · Sistema de soporte
        </p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
