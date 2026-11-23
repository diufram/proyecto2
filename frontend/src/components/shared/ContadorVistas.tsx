import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { contarVistas, registrarVista } from '@/api/vistas'
import type { ConteoVistas } from '@/api/vistas'

const solicitudes = new Map<string, Promise<ConteoVistas>>()

function obtenerConteo(pagina: string): Promise<ConteoVistas> {
  const existente = solicitudes.get(pagina)

  if (existente) {
    return existente
  }

  const clave = `vista:${pagina}`
  const yaRegistrada = sessionStorage.getItem(clave) === '1'

  const solicitud = yaRegistrada
    ? contarVistas(pagina)
    : registrarVista(pagina).then((datos) => {
        sessionStorage.setItem(clave, '1')
        return datos
      })

  solicitudes.set(pagina, solicitud)

  solicitud.catch(() => solicitudes.delete(pagina))

  return solicitud
}

export function ContadorVistas() {
  const { pathname } = useLocation()
  const [total, setTotal] = useState<number | null>(null)

  useEffect(() => {
    let activo = true

    obtenerConteo(pathname)
      .then((datos) => {
        if (activo) {
          setTotal(datos.total)
        }
      })
      .catch(() => {
        if (activo) {
          setTotal(null)
        }
      })

    return () => {
      activo = false
    }
  }, [pathname])

  return <span>Visitas: {total ?? '—'}</span>
}
