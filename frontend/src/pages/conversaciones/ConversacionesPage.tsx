import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Eye,
  MessageSquare,
  Ticket as TicketIcon,
} from 'lucide-react'
import { listarConversaciones } from '@/api/conversaciones'
import type { Conversacion } from '@/types/conversacion'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { useUsuarioActual } from '@/stores/sesionStore'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { EmptyState } from '@/components/shared/EmptyState'
import { EstadoConversacionBadge } from '@/components/shared/EstadoConversacionBadge'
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

export function ConversacionesPage() {
  const navigate = useNavigate()
  const usuario = useUsuarioActual()
  const puedeAuditar =
    usuario.rol.nombre === 'Director' || usuario.rol.nombre === 'Técnico'
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([])
  const [cargando, setCargando] = useState(puedeAuditar)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!puedeAuditar) {
      return
    }

    let activo = true

    listarConversaciones()
      .then((datos) => {
        if (activo) {
          setConversaciones(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudieron cargar las conversaciones.'),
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
  }, [puedeAuditar])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Conversaciones"
        descripcion={
          usuario.rol.nombre === 'Director'
            ? 'Todas las conversaciones del bot.'
            : 'Conversaciones de los tickets que atiendes.'
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!puedeAuditar ? (
        <EmptyState
          titulo="Sin acceso"
          descripcion="Solo el Director y los técnicos pueden auditar conversaciones."
        />
      ) : (
        <TablaCard
          titulo="Historial"
          descripcion={`${conversaciones.length} conversaciones`}
        >
          {cargando ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Cargando conversaciones…
            </p>
          ) : conversaciones.length === 0 ? (
            <EmptyState
              titulo="Sin conversaciones"
              descripcion="No hay conversaciones para mostrar con el rol actual."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Conversación</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>FAQ</TableHead>
                  <TableHead>Creada</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversaciones.map((conversacion) => (
                  <TableRow key={conversacion.conversacion_id}>
                    <TableCell className="max-w-sm">
                      <div className="flex items-center gap-3">
                        <IconoRecurso icono={MessageSquare} />
                        <div className="flex min-w-0 flex-col">
                          <span className="font-medium">
                            Conversación #{conversacion.conversacion_id}
                          </span>
                          <span className="line-clamp-1 text-xs text-muted-foreground">
                            {conversacion.primer_mensaje ?? 'Sin mensajes'}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <EstadoConversacionBadge
                        estado={conversacion.estado}
                      />
                    </TableCell>
                    <TableCell className="max-w-sm text-muted-foreground">
                      <span className="line-clamp-1">
                        {conversacion.faq?.pregunta ?? 'Sin FAQ'}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatearFecha(conversacion.fecha_creacion)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Ver conversación"
                          onClick={() =>
                            navigate(`/conversaciones/${conversacion.conversacion_id}`)
                          }
                        >
                          <Eye className="size-4" />
                        </Button>
                        {conversacion.ticket_id && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Ver ticket"
                            onClick={() =>
                              navigate(`/tickets/${conversacion.ticket_id}`)
                            }
                          >
                            <TicketIcon className="size-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TablaCard>
      )}
    </div>
  )
}
