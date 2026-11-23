import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  MessageSquare,
  MoreHorizontal,
  Ticket as TicketIcon,
} from 'lucide-react'
import { obtenerDashboard } from '@/api/dashboard'
import type { ResumenDashboard } from '@/api/dashboard'
import { getHealth } from '@/api/system'
import { formatearFecha, formatearFechaHora } from '@/utils/fechas'
import { mensajeDeError } from '@/utils/errores'
import type { AppOutletContext } from '@/layouts/AppLayout'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { StatCard } from '@/components/shared/StatCard'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

type EstadoApi = 'loading' | 'online' | 'offline'

export function DashboardPage() {
  const { usuario } = useOutletContext<AppOutletContext>()
  const navigate = useNavigate()
  const [estadoApi, setEstadoApi] = useState<EstadoApi>('loading')
  const [resumen, setResumen] = useState<ResumenDashboard | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    getHealth()
      .then(() => activo && setEstadoApi('online'))
      .catch(() => activo && setEstadoApi('offline'))

    obtenerDashboard()
      .then((datos) => {
        if (activo) {
          setResumen(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(mensajeDeError(fallo, 'No se pudo cargar el panel.'))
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

  const porEstado = resumen?.por_estado
  const estadisticas = [
    {
      titulo: 'Tickets abiertos',
      valor: String(resumen?.abiertos ?? 0),
      detalle: 'En atención',
      icono: TicketIcon,
    },
    {
      titulo: 'En proceso',
      valor: String(porEstado?.en_proceso ?? 0),
      detalle: 'Con técnico asignado',
      icono: Clock,
    },
    {
      titulo: 'Resueltos',
      valor: String(porEstado?.resuelto ?? 0),
      detalle: 'Pendientes de cierre',
      icono: CheckCircle2,
    },
    {
      titulo: 'Sin asignar',
      valor: String(resumen?.sin_asignar ?? 0),
      detalle: 'Requieren técnico',
      icono: AlertCircle,
    },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Hola, {usuario.nombre}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Panel de control
          </h1>
        </div>
      </div>

      {estadoApi === 'loading' ? (
        <Skeleton className="h-16 w-full" />
      ) : (
        <Alert variant={estadoApi === 'offline' ? 'destructive' : 'default'}>
          {estadoApi === 'online' ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <CircleAlert className="size-4" />
          )}
          <AlertTitle>
            {estadoApi === 'online' ? 'API conectada' : 'API sin conexión'}
          </AlertTitle>
          <AlertDescription>
            {estadoApi === 'online'
              ? 'El frontend se comunica con el backend en 127.0.0.1:8000.'
              : 'No se pudo contactar al backend. Revisa que esté en ejecución.'}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {cargando ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((indice) => (
            <Skeleton key={indice} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {estadisticas.map((estadistica) => (
            <StatCard
              key={estadistica.titulo}
              titulo={estadistica.titulo}
              valor={estadistica.valor}
              detalle={estadistica.detalle}
              icono={estadistica.icono}
            />
          ))}
        </div>
      )}

      <Tabs defaultValue="tickets" className="gap-4">
        <TabsList>
          <TabsTrigger value="tickets">Tickets recientes</TabsTrigger>
          <TabsTrigger value="actividad">Actividad</TabsTrigger>
        </TabsList>

        <TabsContent value="tickets">
          <TablaCard
            titulo="Últimos tickets"
            descripcion={`${resumen?.total ?? 0} tickets en total.`}
          >
            {cargando ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Cargando tickets…
              </p>
            ) : (resumen?.ultimos_tickets.length ?? 0) === 0 ? (
              <EmptyState
                titulo="Sin tickets"
                descripcion="Todavía no hay tickets para mostrar."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Técnico</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resumen?.ultimos_tickets.map((ticket) => (
                    <TableRow key={ticket.ticket_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <IconoRecurso icono={TicketIcon} />
                          <div className="flex flex-col">
                            <span className="font-medium">{ticket.titulo}</span>
                            <span className="text-xs text-muted-foreground">
                              {ticket.solicitante.nombre}{' '}
                              {ticket.solicitante.apellido}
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
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Acciones del ticket ${ticket.ticket_id}`}
                            >
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>
                              Ticket #{ticket.ticket_id}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                navigate(`/tickets/${ticket.ticket_id}`)
                              }
                            >
                              <ArrowUpRight className="size-4" />
                              Ver detalle
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                navigate(`/tickets/${ticket.ticket_id}`)
                              }
                            >
                              <MessageSquare className="size-4" />
                              Responder
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TablaCard>
        </TabsContent>

        <TabsContent value="actividad">
          <div className="grid gap-4 lg:grid-cols-2">
            {resumen?.indicadores && (
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                <StatCard
                  titulo="FRT"
                  valor={`${resumen.indicadores.frt.promedio_horas.toFixed(2)} h`}
                  detalle={`${resumen.indicadores.frt.tickets_medidos} tickets medidos`}
                  icono={Clock}
                />
                <StatCard
                  titulo="MTTR"
                  valor={`${resumen.indicadores.mttr.promedio_horas.toFixed(2)} h`}
                  detalle={`${resumen.indicadores.mttr.tickets_medidos} tickets medidos`}
                  icono={CheckCircle2}
                />
              </div>
            )}

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Actividad reciente</CardTitle>
                <CardDescription>
                  Últimas notificaciones enviadas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(resumen?.notificaciones?.length ?? 0) === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Sin actividad registrada.
                  </p>
                ) : (
                  resumen?.notificaciones?.map((notificacion, indice, lista) => (
                    <div key={notificacion.notificacion_id}>
                      <div className="flex items-center gap-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="flex size-7 items-center justify-center rounded-full bg-muted">
                              <CheckCircle2 className="size-4 text-muted-foreground" />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{notificacion.titulo}</TooltipContent>
                        </Tooltip>
                        <div className="flex flex-col">
                          <span className="text-sm">{notificacion.titulo}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatearFechaHora(notificacion.fecha_creacion)}
                          </span>
                        </div>
                      </div>
                      {indice < lista.length - 1 && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
