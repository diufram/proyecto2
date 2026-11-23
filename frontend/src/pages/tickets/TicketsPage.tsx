import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Eye, Ticket as TicketIcon } from 'lucide-react'
import { listarTickets } from '@/api/tickets'
import type { Ticket } from '@/types/ticket'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { useUsuarioActual } from '@/stores/sesionStore'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { EmptyState } from '@/components/shared/EmptyState'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { TablaCard } from '@/components/shared/TablaCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function TicketsPage() {
  const navigate = useNavigate()
  const usuario = useUsuarioActual()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    listarTickets()
      .then((datos) => {
        if (activo) {
          setTickets(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(mensajeDeError(fallo, 'No se pudieron cargar los tickets.'))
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
        titulo="Tickets"
        descripcion={
          usuario.rol.nombre === 'Director'
            ? 'Todos los tickets del sistema.'
            : usuario.rol.nombre === 'Técnico'
              ? 'Tickets asignados a ti.'
              : 'Tus tickets de soporte.'
        }
      />

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <TablaCard
        titulo="Bandeja"
        descripcion={`${tickets.length} tickets`}
      >
        {cargando ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando tickets…
          </p>
        ) : tickets.length === 0 ? (
          <EmptyState
            titulo="Sin tickets"
            descripcion="No hay tickets para mostrar con el rol actual."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Técnico</TableHead>
                <TableHead>Creado</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((ticket) => (
                <TableRow key={ticket.ticket_id}>
                  <TableCell className="max-w-sm">
                    <div className="flex items-center gap-3">
                      <IconoRecurso icono={TicketIcon} />
                      <div className="flex flex-col">
                        <span className="font-medium">{ticket.titulo}</span>
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                          {ticket.descripcion}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{ticket.categoria}</TableCell>
                  <TableCell>
                    <EstadoTicketBadge estado={ticket.estado} />
                  </TableCell>
                  <TableCell>
                    {ticket.tecnico
                      ? `${ticket.tecnico.nombre} ${ticket.tecnico.apellido}`
                      : 'Sin asignar'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatearFecha(ticket.fecha_creacion)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Ver ticket ${ticket.ticket_id}`}
                      onClick={() => navigate(`/tickets/${ticket.ticket_id}`)}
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
