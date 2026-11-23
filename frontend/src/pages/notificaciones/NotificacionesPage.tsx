import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Bell, Eye } from 'lucide-react'
import { listarNotificaciones } from '@/api/notificaciones'
import type { Notificacion } from '@/types/notificacion'
import { mensajeDeError } from '@/utils/errores'
import { formatearFechaHora } from '@/utils/fechas'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Chip } from '@/components/shared/Chip'
import { EmptyState } from '@/components/shared/EmptyState'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { PageHeader } from '@/components/shared/PageHeader'
import { TablaCard } from '@/components/shared/TablaCard'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

function eventoDe(titulo: string) {
  return titulo.split('] ')[1] ?? titulo
}

export function NotificacionesPage() {
  const navigate = useNavigate()
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    listarNotificaciones()
      .then((datos) => {
        if (activo) {
          setNotificaciones(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudieron cargar las notificaciones.'),
          )
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false)
        }
      })

    return () => {
      activo = false
    }
  }, [])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Notificaciones"
        descripcion="Correos informativos enviados al solicitante. No se responden ni sincronizan hilos."
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <TablaCard
        titulo="Historial"
        descripcion={`${notificaciones.length} correos`}
      >
        {cargando ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando notificaciones…
          </p>
        ) : notificaciones.length === 0 ? (
          <EmptyState
            titulo="Sin notificaciones"
            descripcion="Todavía no se enviaron correos."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Notificación</TableHead>
                <TableHead>Enviada</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {notificaciones.map((notificacion) => (
                <TableRow key={notificacion.notificacion_id}>
                  <TableCell className="max-w-xl">
                    <div className="flex items-center gap-3">
                      <IconoRecurso icono={Bell} />
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <Chip color="sky">
                          {eventoDe(notificacion.titulo)}
                        </Chip>
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                          {notificacion.contenido}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatearFechaHora(notificacion.fecha_creacion)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Ver ticket"
                      onClick={() =>
                        navigate(`/tickets/${notificacion.ticket_id}`)
                      }
                    >
                      <Eye className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TablaCard>
    </div>
  )
}
