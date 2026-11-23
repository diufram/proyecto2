import { useEffect, useState } from 'react'
import { AlertCircle, Clock3, Info, Timer } from 'lucide-react'
import { obtenerFrt, obtenerMttr } from '@/api/indicadores'
import type { Indicador } from '@/types/reporte'
import { useUsuarioActual } from '@/stores/sesionStore'
import { mensajeDeError } from '@/utils/errores'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Chip } from '@/components/shared/Chip'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export function IndicadoresPage() {
  const usuario = useUsuarioActual()
  const esDirector = usuario.rol.nombre === 'Director'
  const [frt, setFrt] = useState<Indicador | null>(null)
  const [mttr, setMttr] = useState<Indicador | null>(null)
  const [cargando, setCargando] = useState(esDirector)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!esDirector) {
      return
    }

    let activo = true

    Promise.all([obtenerFrt(), obtenerMttr()])
      .then(([datosFrt, datosMttr]) => {
        if (activo) {
          setFrt(datosFrt)
          setMttr(datosMttr)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudieron calcular los indicadores.'),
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

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Indicadores"
        descripcion="Tiempos de respuesta y resolución del soporte. Solo el Director tiene acceso."
      />

      {!esDirector ? (
        <EmptyState
          titulo="Sin acceso"
          descripcion="Los indicadores están disponibles únicamente para el Director."
        />
      ) : (
        <>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {cargando || !frt || !mttr ? (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Calculando indicadores…
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Clock3 className="size-4 text-muted-foreground" />
                        FRT
                      </CardTitle>
                      <Chip color="sky">Primera respuesta</Chip>
                    </div>
                    <CardDescription>
                      Tiempo hasta la primera respuesta del técnico.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-semibold">
                      {frt.promedio_horas.toFixed(2)} h
                    </p>
                    <p className="text-xs text-muted-foreground">Promedio</p>
                    <Separator className="my-4" />
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-lg font-semibold">
                          {frt.tickets_medidos}
                        </p>
                        <p className="text-xs text-muted-foreground">Medidos</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">
                          {frt.tickets_excluidos}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Sin respuesta
                        </p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">
                          {frt.tickets_total}
                        </p>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Timer className="size-4 text-muted-foreground" />
                        MTTR
                      </CardTitle>
                      <Chip color="emerald">Resolución</Chip>
                    </div>
                    <CardDescription>
                      Tiempo hasta resolver el ticket.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-semibold">
                      {mttr.promedio_horas.toFixed(2)} h
                    </p>
                    <p className="text-xs text-muted-foreground">Promedio</p>
                    <Separator className="my-4" />
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="text-lg font-semibold">
                          {mttr.tickets_medidos}
                        </p>
                        <p className="text-xs text-muted-foreground">Medidos</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">
                          {mttr.tickets_excluidos}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Sin resolver
                        </p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold">
                          {mttr.tickets_total}
                        </p>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Info className="size-4 text-muted-foreground" />
                    Cómo se calculan
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium text-foreground">FRT:</span>{' '}
                    primer mensaje del técnico menos la creación del ticket.
                  </p>
                  <p>
                    <span className="font-medium text-foreground">MTTR:</span>{' '}
                    fecha de resolución menos la creación del ticket.
                  </p>
                  <p>
                    Se calcula en tiempo corrido (24/7) y sobre todo el
                    historial.
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}
