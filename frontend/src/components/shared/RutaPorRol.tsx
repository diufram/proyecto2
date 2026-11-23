import { Navigate, Outlet, useOutletContext } from 'react-router-dom'
import { inicioPara } from '@/config/navigation'
import { useSesionStore } from '@/stores/sesionStore'
import type { AppOutletContext } from '@/layouts/AppLayout'
import type { NombreRol } from '@/types/usuario'

interface Props {
  roles: NombreRol[]
}

export function RutaPorRol({ roles }: Props) {
  const usuario = useSesionStore((state) => state.usuario)
  const contexto = useOutletContext<AppOutletContext | undefined>()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  if (!roles.includes(usuario.rol.nombre)) {
    return <Navigate to={inicioPara(usuario.rol.nombre)} replace />
  }

  return <Outlet context={contexto} />
}
