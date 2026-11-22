import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Send,
} from 'lucide-react'
import {
  adjuntarArchivo,
  asignarTicket,
  cerrarTicket,
  responderTicket,
  resolverTicket,
  verTicket,
} from '@/api/tickets'
import { listarTecnicos } from '@/api/usuarios'
import { useUsuarioActual } from '@/stores/authStore'
import type { Ticket } from '@/types/ticket'
import type { UsuarioAdmin } from '@/types/usuario'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { Chip } from '@/components/shared/Chip'
import { ZonaAdjuntar } from '@/components/shared/ZonaAdjuntar'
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
import { Textarea } from '@/components/ui/textarea'

export function TicketDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const usuario = useUsuarioActual()
  const ticketId = Number(id)
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [tecnicos, setTecnicos] = useState<UsuarioAdmin[]>([])
  const [tecnicoId, setTecnicoId] = useState('')
  const [texto, setTexto] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [errorArchivo, setErrorArchivo] = useState('')
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const [enviando, setEnviando] = useState(false)
  const previewUrl = useMemo(
    () => (archivo ? URL.createObjectURL(archivo) : null),
    [archivo],
  )

  useEffect(
    () => () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    },
    [previewUrl],
  )

  useEffect(() => {
    let activo = true

    verTicket(ticketId)
      .then((datos) => {
        if (!activo) {
          return
        }

        setTicket(datos)
        setTecnicoId(datos.tecnico ? String(datos.tecnico.id) : '')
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
  }, [ticketId])

  useEffect(() => {
    if (usuario.rol !== 'Director') {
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
          setErrorAccion(
            mensajeDeError(fallo, 'No se pudieron cargar los técnicos.'),
          )
        }
      })

    return () => {
      activo = false
    }
  }, [usuario.rol])

  const recargar = async () => {
    const datos = await verTicket(ticketId)
    setTicket(datos)
    setTecnicoId(datos.tecnico ? String(datos.tecnico.id) : '')
  }

  const enviarRespuesta = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    if (!ticket || (!texto.trim() && !archivo)) {
      return
    }

    setEnviando(true)
    setErrorAccion('')

    try {
      const mensaje = await responderTicket(
        ticket.id,
        texto.trim() || 'Archivo adjunto',
      )
      setTexto('')

      if (archivo) {
        try {
          await adjuntarArchivo(ticket.id, mensaje.id, archivo)
          setArchivo(null)
          setErrorArchivo('')
        } catch (fallo) {
          setErrorAccion(
            mensajeDeError(
              fallo,
              'El mensaje se envió, pero no se pudo adjuntar el archivo.',
            ),
          )
        }
      }

      await recargar()
    } catch (fallo) {
      setErrorAccion(mensajeDeError(fallo, 'No se pudo enviar la respuesta.'))
    } finally {
      setEnviando(false)
    }
  }

  const asignar = async () => {
    if (!ticket || !tecnicoId) {
      return
    }

    setEnviando(true)
    setErrorAccion('')

    try {
      await asignarTicket(ticket.id, Number(tecnicoId))
      await recargar()
    } catch (fallo) {
      setErrorAccion(mensajeDeError(fallo, 'No se pudo asignar el ticket.'))
    } finally {
      setEnviando(false)
    }
  }

  const resolver = async () => {
    if (!ticket) {
      return
    }

    setEnviando(true)
    setErrorAccion('')

    try {
      await resolverTicket(ticket.id)
      await recargar()
    } catch (fallo) {
      setErrorAccion(mensajeDeError(fallo, 'No se pudo resolver el ticket.'))
    } finally {
      setEnviando(false)
    }
  }

  const cerrar = async () => {
    if (!ticket) {
      return
    }

    setEnviando(true)
    setErrorAccion('')

    try {
      await cerrarTicket(ticket.id)
      await recargar()
    } catch (fallo) {
      setErrorAccion(mensajeDeError(fallo, 'No se pudo cerrar el ticket.'))
    } finally {
      setEnviando(false)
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

  const esDirector = usuario.rol === 'Director'
  const esTecnicoAsignado =
    usuario.rol === 'Técnico' && ticket.tecnico?.id === usuario.id
  const esSolicitante = ticket.solicitante.id === usuario.id
  const resuelto = ticket.estado === 'resuelto'
  const cerrado = ticket.estado === 'cerrado'
  const puedeVer = esDirector || esTecnicoAsignado || esSolicitante
  const puedeResponder =
    !cerrado && (esTecnicoAsignado || esSolicitante)
  const puedeAsignar = esDirector && !resuelto && !cerrado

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
              {ticket.asunto}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <EstadoTicketBadge estado={ticket.estado} />
              <Chip>{ticket.categoria}</Chip>
            </div>
          </div>
        </div>
      </div>

      {errorAccion && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{errorAccion}</AlertDescription>
        </Alert>
      )}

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
                  key={mensaje.id}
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
                <form onSubmit={enviarRespuesta} className="space-y-3">
                  <Textarea
                    value={texto}
                    maxLength={1000}
                    rows={3}
                    placeholder="Escribe una respuesta…"
                    onChange={(evento) => setTexto(evento.target.value)}
                  />

                  <ZonaAdjuntar
                    archivo={archivo}
                    previewUrl={previewUrl}
                    onSeleccionar={(seleccionado) => setArchivo(seleccionado)}
                    onQuitar={() => setArchivo(null)}
                    onError={setErrorArchivo}
                  />

                  {errorArchivo && (
                    <p className="text-xs text-destructive">{errorArchivo}</p>
                  )}

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={enviando || (!texto.trim() && !archivo)}
                    >
                      <Send className="size-4" />
                      {enviando ? 'Enviando…' : 'Enviar'}
                    </Button>
                  </div>
                </form>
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
                  <Select value={tecnicoId} onValueChange={setTecnicoId}>
                    <SelectTrigger id="ticket-tecnico" className="w-full">
                      <SelectValue placeholder="Selecciona un técnico" />
                    </SelectTrigger>
                    <SelectContent>
                      {tecnicos.map((tecnico) => (
                        <SelectItem
                          key={tecnico.id}
                          value={String(tecnico.id)}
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
                  disabled={!tecnicoId || enviando}
                >
                  {enviando ? 'Asignando…' : 'Asignar'}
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
                    disabled={enviando}
                  >
                    {enviando ? 'Cerrando…' : 'Cerrar ticket'}
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={() => void resolver()}
                    disabled={enviando}
                  >
                    {enviando ? 'Resolviendo…' : 'Resolver ticket'}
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
