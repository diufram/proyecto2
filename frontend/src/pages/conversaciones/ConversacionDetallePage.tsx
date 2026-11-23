import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { verConversacion } from '@/api/conversaciones'
import type { Conversacion } from '@/types/conversacion'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { EstadoConversacionBadge } from '@/components/shared/EstadoConversacionBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { MensajeBurbuja } from '@/components/shared/MensajeBurbuja'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function ConversacionDetallePage() {
  const params = useParams()
  const navigate = useNavigate()
  const conversacion_id = Number(params.conversacion_id)
  const [conversacion, setConversacion] = useState<Conversacion | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    verConversacion(conversacion_id)
      .then((datos) => {
        if (activo) {
          setConversacion(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudo cargar la conversación.'),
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
  }, [conversacion_id])

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => navigate('/conversaciones')}
      >
        <ArrowLeft className="size-4" />
        Volver
      </Button>

      {cargando ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Cargando conversación…
          </CardContent>
        </Card>
      ) : error || !conversacion ? (
        <EmptyState
          titulo="No se pudo abrir la conversación"
          descripcion={error || 'El registro solicitado no existe.'}
        />
      ) : (
        <>
          <PageHeader
            titulo={`Conversación #${conversacion.conversacion_id}`}
            descripcion="Auditoría del historial con el bot."
          >
            <EstadoConversacionBadge estado={conversacion.estado} />
            {conversacion.ticket_id && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  navigate(`/tickets/${conversacion.ticket_id}`)
                }
              >
                Ver ticket #{conversacion.ticket_id}
              </Button>
            )}
          </PageHeader>

          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <Card>
              <CardHeader>
                <CardTitle>Mensajes</CardTitle>
                <CardDescription>
                  Historial completo de la conversación.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {conversacion.mensajes.map((mensaje) => (
                  <MensajeBurbuja key={mensaje.mensaje_id} mensaje={mensaje} />
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detalle</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">FAQ</p>
                  <p className="font-medium">
                    {conversacion.faq?.pregunta ?? 'Sin FAQ'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ticket</p>
                  <p className="font-medium">
                    {conversacion.ticket_id
                      ? `#${conversacion.ticket_id}`
                      : 'No escalada'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Creada</p>
                  <p className="font-medium">
                    {formatearFecha(conversacion.fecha_creacion)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
