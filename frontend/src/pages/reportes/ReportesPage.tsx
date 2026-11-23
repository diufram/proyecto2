import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Bot,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  MessageSquare,
  Tags,
  Ticket as TicketIcon,
  UserRound,
} from 'lucide-react'
import { obtenerReporteBot, obtenerReporteTickets } from '@/api/reportes'
import type { ReporteBot, ReporteTickets } from '@/types/reporte'
import { useUsuarioActual } from '@/stores/sesionStore'
import { mensajeDeError } from '@/utils/errores'
import type { EstadoTicket } from '@/types/ticket'
import { formatearFecha } from '@/utils/fechas'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Chip } from '@/components/shared/Chip'
import { EmptyState } from '@/components/shared/EmptyState'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function ReportesPage() {
  const usuario = useUsuarioActual()
  const esDirector = usuario.rol.nombre === 'Director'
  const [tickets, setTickets] = useState<ReporteTickets | null>(null)
  const [bot, setBot] = useState<ReporteBot | null>(null)
  const [cargando, setCargando] = useState(esDirector)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!esDirector) {
      return
    }

    let activo = true

    Promise.all([obtenerReporteTickets(), obtenerReporteBot()])
      .then(([datosTickets, datosBot]) => {
        if (activo) {
          setTickets(datosTickets)
          setBot(datosBot)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudieron cargar los reportes.'),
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
  }, [esDirector])

  const resueltos =
    (tickets?.por_estado.resuelto ?? 0) +
    (tickets?.por_estado.cerrado ?? 0)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Reportes"
        descripcion="Estadísticas de tickets y del bot. Solo el Director tiene acceso."
      >
        {tickets && (
          <Chip color="sky" conPunto={false}>
            <CalendarDays className="size-3" />
            {formatearFecha(tickets.periodo.desde)} –{' '}
            {formatearFecha(tickets.periodo.hasta)}
          </Chip>
        )}
      </PageHeader>

      {!esDirector ? (
        <EmptyState
          titulo="Sin acceso"
          descripcion="Los reportes están disponibles únicamente para el Director."
        />
      ) : (
        <>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {cargando || !tickets || !bot ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Cargando reportes…
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  titulo="Tickets"
                  valor={String(tickets.total)}
                  detalle="En el período"
                  icono={TicketIcon}
                />
                <StatCard
                  titulo="Resueltos"
                  valor={String(resueltos)}
                  detalle="Resueltos y cerrados"
                  icono={CheckCircle2}
                />
                <StatCard
                  titulo="Conversaciones"
                  valor={String(bot.total)}
                  detalle="Atendidas por el bot"
                  icono={MessageSquare}
                />
                <StatCard
                  titulo="Resueltas por el bot"
                  valor={String(bot.resueltas)}
                  detalle="Sin escalar a ticket"
                  icono={Bot}
                />
              </div>

              <h2 className="text-lg font-semibold tracking-tight">
                Reporte de tickets
              </h2>

              <div className="grid gap-4 lg:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle>Por estado</CardTitle>
                    <CardDescription>
                      Distribución del período.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {(
                      Object.entries(tickets.por_estado) as [
                        EstadoTicket,
                        number,
                      ][]
                    ).map(([estado, total]) => (
                      <div
                        key={estado}
                        className="flex items-center justify-between"
                      >
                        <EstadoTicketBadge estado={estado} />
                        <span className="text-sm font-medium">{total}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Por categoría</CardTitle>
                    <CardDescription>Tickets por área.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Categoría</TableHead>
                          <TableHead className="text-right">
                            Tickets
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tickets.por_categoria.map((item) => (
                          <TableRow key={item.categoria}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <IconoRecurso icono={Tags} />
                                <span>{item.categoria}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {item.total}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Por técnico</CardTitle>
                    <CardDescription>Carga atendida.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Técnico</TableHead>
                          <TableHead className="text-right">
                            Tickets
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tickets.por_tecnico.map((item) => (
                          <TableRow key={item.tecnico}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <IconoRecurso icono={UserRound} />
                                <span>{item.tecnico}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {item.total}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <h2 className="text-lg font-semibold tracking-tight">
                Reporte del bot
              </h2>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  titulo="Conversaciones"
                  valor={String(bot.total)}
                  detalle="Total del período"
                  icono={MessageSquare}
                />
                <StatCard
                  titulo="Resueltas"
                  valor={String(bot.resueltas)}
                  detalle="Resueltas por el bot"
                  icono={CheckCircle2}
                />
                <StatCard
                  titulo="Escaladas"
                  valor={String(bot.escaladas)}
                  detalle="Derivadas a ticket"
                  icono={TicketIcon}
                />
                <StatCard
                  titulo="Abiertas"
                  valor={String(bot.abiertas)}
                  detalle="Sin resolver aún"
                  icono={CircleHelp}
                />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>FAQ más usadas</CardTitle>
                  <CardDescription>
                    Preguntas que más respondió el bot.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pregunta</TableHead>
                        <TableHead className="text-right">Usos</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bot.faq_mas_usadas.map((item) => (
                        <TableRow key={item.faq}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <IconoRecurso icono={CircleHelp} />
                              <span>{item.faq}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {item.total}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}
