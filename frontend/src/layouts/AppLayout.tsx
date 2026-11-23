import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  LifeBuoy,
  LogOut,
  Menu,
  UserRound,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { CONFIG_ITEM, navItemsFor } from '@/config/navigation'
import { useSesionStore } from '@/stores/sesionStore'
import type { NavItem } from '@/config/navigation'
import type { Usuario } from '@/types/usuario'
import { BuscadorGlobal } from '@/components/shared/BuscadorGlobal'
import { RolBadge } from '@/components/shared/RolBadge'
import { ContadorVistas } from '@/components/shared/ContadorVistas'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { TooltipProvider } from '@/components/ui/tooltip'

export interface AppOutletContext {
  usuario: Usuario
}

interface AppLayoutProps {
  usuario: Usuario
}

export function AppLayout({ usuario }: AppLayoutProps) {
  const navigate = useNavigate()
  const cerrarSesion = useSesionStore((state) => state.cerrarSesion)
  const [menuAbierto, setMenuAbierto] = useState(true)
  const items = navItemsFor(usuario.rol.nombre)

  const salir = async () => {
    await cerrarSesion()
    navigate('/login', { replace: true })
  }

  const renderNavLink = (item: NavItem) => {
    const Icono = item.icon

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === '/'}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-3 rounded-md border-l-2 border-transparent px-3 py-2 text-sm font-medium transition-colors',
            isActive
              ? 'border-primary bg-primary/10 font-semibold text-primary'
              : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
          )
        }
      >
        <Icono className="size-4 shrink-0" />
        {item.label}
      </NavLink>
    )
  }

  const navegacion = (
    <nav className="flex flex-col gap-1">
      {items.map(renderNavLink)}
    </nav>
  )

  return (
    <TooltipProvider>
      <div className="flex h-svh overflow-hidden bg-muted/40">
        <aside
          className={cn(
            'h-full w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground',
            menuAbierto ? 'flex' : 'hidden',
          )}
        >
          <div className="flex h-16 items-center gap-2 border-b px-6">
            <LifeBuoy className="size-5" />
            <p className="text-sm font-semibold">Mesa de ayuda</p>
          </div>
          <div className="flex-1 overflow-y-auto p-3">{navegacion}</div>
          <div className="border-t p-3">
            {renderNavLink(CONFIG_ITEM)}
            <p className="mt-2 px-3 text-xs text-muted-foreground">
              Sistema de soporte · v1
            </p>
          </div>
        </aside>

        <div className="flex h-full min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 lg:px-6">
            <Button
              variant="ghost"
              size="icon"
              aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={menuAbierto}
              onClick={() => setMenuAbierto((abierto) => !abierto)}
            >
              <Menu className="size-5" />
            </Button>

            <BuscadorGlobal />

            <div className="ml-auto flex items-center gap-1">
              <Separator orientation="vertical" className="mx-1 h-6" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-9 gap-2 px-2">
                    <Avatar className="size-7">
                      <AvatarFallback>
                        <UserRound className="size-4" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden text-left sm:block">
                      <span className="block text-sm font-medium">
                        {usuario.nombre} {usuario.apellido}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {usuario.rol.nombre}
                      </span>
                    </span>
                    <ChevronDown className="size-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="flex flex-col items-start gap-1 py-2">
                    <span className="w-full truncate text-sm font-medium text-foreground">
                      {usuario.nombre} {usuario.apellido}
                    </span>
                    <span className="w-full truncate text-xs font-normal text-muted-foreground">
                      {usuario.correo}
                    </span>
                    <RolBadge rol={usuario.rol.nombre} className="mt-0.5" />
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => void salir()}>
                    <LogOut className="size-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto p-4 lg:p-6">
            <Outlet context={{ usuario } satisfies AppOutletContext} />
          </main>

          <footer className="flex shrink-0 flex-col gap-1 border-t bg-background px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-6">
            <span>© 2026 Mesa de Ayuda</span>
            <ContadorVistas />
          </footer>
        </div>
      </div>
    </TooltipProvider>
  )
}
