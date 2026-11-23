import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Info } from 'lucide-react'
import { toast } from 'sonner'
import {
  asignarTicket,
  cerrarTicket,
  resolverTicket,
  verTicket,
} from '@/api/tickets'
import { listarTecnicos } from '@/api/usuarios'
import { useUsuarioActual } from '@/stores/sesionStore'
import type { Ticket } from '@/types/ticket'
import type { Tecnico } from '@/types/usuario'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { RespuestaTicketForm } from '@/components/forms/RespuestaTicketForm'
import { Chip } from '@/components/shared/Chip'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
import { MensajeBurbuja } from '@/components/shared/MensajeBurbuja'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

export function TicketDetallePage() {
  const params = useParams()
  const navigate = useNavigate()
  const usuario = useUsuarioActual()
  const ticket_id = Number(params.ticket_id)
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([])
  const [tecnico_ci, setTecnico_ci] = useState('')
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    let activo = true

    verTicket(ticket_id)
      .then((datos) => {
        if (!activo) {
          return
        }

        setTicket(datos)
      })
      .catch((fallo) => {
        if (activo) {
          setErrorCarga(
            mensajeDeError(fallo, 'No se pudo cargar el ticket.'),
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
  }, [ticket_id])

  useEffect(() => {
    if (usuario.rol.nombre !== 'Director') {
      return
    }

    let activo = true

    listarTecnicos()
      .then((datos) => {
        if (activo) {
          setTecnicos(datos.filter((tecnico) => tecnico.activo))
        }
      })
      .catch((fallo) => {
        if (activo) {
          toast.error('No se pudieron cargar los técnicos', {
            description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
          })
        }
      })

    return () => {
      activo = false
    }
  }, [usuario.rol])

  const recargar = async () => {
    const datos = await verTicket(ticket_id)
    setTicket(datos)
  }

  const asignar = async () => {
    if (!ticket || !tecnico_ci) {
      return
    }

    setProcesando(true)

    try {
      await asignarTicket(ticket.ticket_id, Number(tecnico_ci))
      toast.success('Ticket asignado')
      await recargar()
    } catch (fallo) {
      toast.error('No se pudo asignar el ticket', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
    } finally {
      setProcesando(false)
    }
  }

  const resolver = async () => {
    if (!ticket) {
      return
    }

    setProcesando(true)

    try {
      await resolverTicket(ticket.ticket_id)
      toast.success('Ticket resuelto')
      await recargar()
    } catch (fallo) {
      toast.error('No se pudo resolver el ticket', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
    } finally {
      setProcesando(false)
    }
  }

  const cerrar = async () => {
    if (!ticket) {
      return
    }

    setProcesando(true)

    try {
      await cerrarTicket(ticket.ticket_id)
      toast.success('Ticket cerrado')
      await recargar()
    } catch (fallo) {
      toast.error('No se pudo cerrar el ticket', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
    } finally {
      setProcesando(false)
    }
  }

  if (cargando) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Cargando ticket…
          </CardContent>
        </Card>
      </div>
    )
  }

  if (errorCarga) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>No se pudo abrir el ticket</CardTitle>
            <CardDescription>{errorCarga}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/tickets')}>
              Volver a tickets
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!ticket) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Ticket no encontrado</CardTitle>
            <CardDescription>El ticket solicitado no existe.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/tickets')}>
              Volver a tickets
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const esDirector = usuario.rol.nombre === 'Director'
  const esTecnicoAsignado =
    usuario.rol.nombre === 'Técnico' && ticket.tecnico?.ci === usuario.ci
  const esSolicitante = ticket.solicitante.ci === usuario.ci
  const resuelto = ticket.estado === 'resuelto'
  const cerrado = ticket.estado === 'cerrado'
  const puedeVer = esDirector || esTecnicoAsignado || esSolicitante
  const puedeResponder = !cerrado && (esTecnicoAsignado || esSolicitante)
  const puedeAsignar = esDirector && !resuelto && !cerrado && !ticket?.tecnico

  if (!puedeVer) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Alert variant="destructive">
          <AlertTitle>Sin permiso</AlertTitle>
          <AlertDescription>
            No tienes acceso a este ticket con el rol actual.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Volver"
            onClick={() => navigate('/tickets')}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              {ticket.titulo}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <EstadoTicketBadge estado={ticket.estado} />
              <Chip>{ticket.categoria}</Chip>
            </div>
          </div>
        </div>
      </div>

      {resuelto && (
        <Alert>
          <CheckCircle2 className="size-4" />
          <AlertTitle>Ticket resuelto</AlertTitle>
          <AlertDescription>
            El ticket fue resuelto y está pendiente de cierre.
          </AlertDescription>
        </Alert>
      )}

      {cerrado && (
        <Alert>
          <CheckCircle2 className="size-4" />
          <AlertTitle>Ticket cerrado</AlertTitle>
          <AlertDescription>
            Este ticket finalizó y no admite más respuestas.
          </AlertDescription>
        </Alert>
      )}

      {esDirector && !cerrado && (
        <Alert>
          <Info className="size-4" />
          <AlertTitle>Supervisión</AlertTitle>
          <AlertDescription>
            Como Director puedes asignar y revisar, pero no responder.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Conversación</CardTitle>
              <CardDescription>{ticket.descripcion}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.mensajes.map((mensaje) => (
                <MensajeBurbuja
                  key={mensaje.mensaje_id}
                  mensaje={mensaje}
                  propio={
                    (mensaje.emisor === 'tecnico' && esTecnicoAsignado) ||
                    ((mensaje.emisor === 'docente' ||
                      mensaje.emisor === 'estudiante') &&
                      esSolicitante)
                  }
                />
              ))}
            </CardContent>
          </Card>

          {puedeResponder && (
            <Card>
              <CardContent className="pt-6">
                <RespuestaTicketForm
                  ticket_id={ticket.ticket_id}
                  onEnviado={recargar}
                />
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Detalle</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Solicitante</p>
                <p className="font-medium">
                  {ticket.solicitante.nombre} {ticket.solicitante.apellido}
                </p>
                <p className="text-xs text-muted-foreground">
                  {ticket.solicitante.correo}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Técnico</p>
                <p className="font-medium">
                  {ticket.tecnico
                    ? `${ticket.tecnico.nombre} ${ticket.tecnico.apellido}`
                    : 'Sin asignar'}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Conversación</p>
                <p className="font-medium">#{ticket.conversacion_id}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Creado</p>
                <p className="font-medium">
                  {formatearFecha(ticket.fecha_creacion)}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Resuelto</p>
                <p className="font-medium">
                  {ticket.fecha_resuelto
                    ? formatearFecha(ticket.fecha_resuelto)
                    : '—'}
                </p>
              </div>
            </CardContent>
          </Card>

          {puedeAsignar && (
            <Card>
              <CardHeader>
                <CardTitle>Asignación</CardTitle>
                <CardDescription>
                  Elige al técnico responsable.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="ticket-tecnico">Técnico</Label>
                  <Select value={tecnico_ci} onValueChange={setTecnico_ci}>
                    <SelectTrigger id="ticket-tecnico" className="w-full">
                      <SelectValue placeholder="Selecciona un técnico" />
                    </SelectTrigger>
                    <SelectContent>
                      {tecnicos.map((tecnico) => (
                        <SelectItem
                          key={tecnico.ci}
                          value={String(tecnico.ci)}
                        >
                          {tecnico.nombre} {tecnico.apellido}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {tecnicos.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No hay técnicos activos disponibles.
                    </p>
                  )}
                </div>
                <Button
                  className="w-full"
                  onClick={() => void asignar()}
                  disabled={!tecnico_ci || procesando}
                >
                  {procesando ? 'Asignando…' : 'Asignar'}
                </Button>
              </CardContent>
            </Card>
          )}

          {esTecnicoAsignado && !cerrado && (
            <Card>
              <CardHeader>
                <CardTitle>Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {resuelto ? (
                  <Button
                    className="w-full"
                    onClick={() => void cerrar()}
                    disabled={procesando}
                  >
                    {procesando ? 'Cerrando…' : 'Cerrar ticket'}
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => void resolver()}
                    disabled={procesando}
                  >
                    {procesando ? 'Resolviendo…' : 'Resolver ticket'}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Separator />
    </div>
  )
}
