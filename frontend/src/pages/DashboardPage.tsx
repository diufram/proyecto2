import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  Clock,
  MessageSquare,
  MoreHorizontal,
  Ticket as TicketIcon,
} from 'lucide-react'
import { getHealth } from '@/api/system'
import { formatearFecha } from '@/utils/fechas'
import type { AppOutletContext } from '@/layouts/AppLayout'
import type { EstadoTicket } from '@/types/ticket'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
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

interface TicketFila {
  id: number
  asunto: string
  categoria: string
  estado: EstadoTicket
  tecnico: string
  fecha: string
}

const TICKETS: TicketFila[] = [
  {
    id: 21,
    asunto: 'No puedo entrar a Moodle',
    categoria: 'Acceso y contraseñas',
    estado: 'en_proceso',
    tecnico: 'Técnico Soporte',
    fecha: '2026-11-21',
  },
  {
    id: 20,
    asunto: 'Error al subir una tarea',
    categoria: 'Moodle',
    estado: 'pendiente',
    tecnico: 'Técnico Soporte',
    fecha: '2026-11-20',
  },
  {
    id: 19,
    asunto: 'Correo institucional sin espacio',
    categoria: 'Correo institucional',
    estado: 'resuelto',
    tecnico: 'Técnico Redes',
    fecha: '2026-11-19',
  },
  {
    id: 18,
    asunto: 'WiFi lento en el laboratorio',
    categoria: 'Red y conectividad',
    estado: 'asignado',
    tecnico: 'Técnico Redes',
    fecha: '2026-11-18',
  },
  {
    id: 17,
    asunto: 'Solicitud de nueva cuenta',
    categoria: 'Otros',
    estado: 'cerrado',
    tecnico: 'Técnico Soporte',
    fecha: '2026-11-17',
  },
]

const ESTADISTICAS = [
  {
    titulo: 'Tickets abiertos',
    valor: '12',
    detalle: '+3 hoy',
    icono: TicketIcon,
  },
  {
    titulo: 'En proceso',
    valor: '5',
    detalle: '2 sin respuesta',
    icono: Clock,
  },
  {
    titulo: 'Resueltos',
    valor: '28',
    detalle: '+8 esta semana',
    icono: CheckCircle2,
  },
  {
    titulo: 'Conversaciones',
    valor: '46',
    detalle: '35 resueltas por el bot',
    icono: MessageSquare,
  },
]

export function DashboardPage() {
  const { usuario } = useOutletContext<AppOutletContext>()
  const [estadoApi, setEstadoApi] = useState<EstadoApi>('loading')

  useEffect(() => {
    let activo = true

    getHealth()
      .then(() => activo && setEstadoApi('online'))
      .catch(() => activo && setEstadoApi('offline'))

    return () => {
      activo = false
    }
  }, [])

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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ESTADISTICAS.map((estadistica) => (
          <StatCard
            key={estadistica.titulo}
            titulo={estadistica.titulo}
            valor={estadistica.valor}
            detalle={estadistica.detalle}
            icono={estadistica.icono}
          />
        ))}
      </div>

      <Tabs defaultValue="tickets" className="gap-4">
        <TabsList>
          <TabsTrigger value="tickets">Tickets recientes</TabsTrigger>
          <TabsTrigger value="actividad">Actividad</TabsTrigger>
        </TabsList>

        <TabsContent value="tickets">
          <TablaCard
            titulo="Últimos tickets"
            descripcion="Movimiento reciente de la mesa de ayuda."
          >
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
                {TICKETS.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <IconoRecurso icono={TicketIcon} />
                        <div className="flex flex-col">
                          <span className="font-medium">{ticket.asunto}</span>
                          <span className="text-xs text-muted-foreground">
                            Solicitante registrado
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{ticket.categoria}</TableCell>
                    <TableCell>
                      <EstadoTicketBadge estado={ticket.estado} />
                    </TableCell>
                    <TableCell>{ticket.tecnico}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatearFecha(ticket.fecha)}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Acciones del ticket ${ticket.id}`}
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>
                            Ticket #{ticket.id}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <ArrowUpRight className="size-4" />
                            Ver detalle
                          </DropdownMenuItem>
                          <DropdownMenuItem>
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
          </TablaCard>
        </TabsContent>

        <TabsContent value="actividad">
          <Card>
            <CardHeader>
              <CardTitle>Actividad</CardTitle>
              <CardDescription>
                Eventos recientes del sistema.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                'Ticket #21 asignado a Técnico Soporte',
                'Nueva respuesta del soporte en el ticket #20',
                'Ticket #19 marcado como resuelto',
                'Conversación #13 resuelta por el bot',
              ].map((evento, indice, lista) => (
                <div key={evento}>
                  <div className="flex items-center gap-3">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="flex size-7 items-center justify-center rounded-full bg-muted">
                          <CheckCircle2 className="size-4 text-muted-foreground" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>{evento}</TooltipContent>
                    </Tooltip>
                    <div className="flex flex-col">
                      <span className="text-sm">{evento}</span>
                      <span className="text-xs text-muted-foreground">
                        Hace {indice + 1} h
                      </span>
                    </div>
                  </div>
                  {indice < lista.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
