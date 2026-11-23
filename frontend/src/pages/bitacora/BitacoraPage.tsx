import { useEffect, useState } from 'react'
import { LogIn, ScrollText, ShieldAlert } from 'lucide-react'
import { listarBitacora } from '@/api/bitacora'
import { useUsuarioActual } from '@/stores/sesionStore'
import type { RegistroBitacora } from '@/types/bitacora'
import { mensajeDeError } from '@/utils/errores'
import { formatearFechaHora } from '@/utils/fechas'
import { EmptyState } from '@/components/shared/EmptyState'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function BitacoraPage() {
  const usuario = useUsuarioActual()
  const esDirector = usuario.rol.nombre === 'Director'
  const [registros, setRegistros] = useState<RegistroBitacora[]>([])
  const [cargando, setCargando] = useState(esDirector)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!esDirector) {
      return
    }

    let activo = true

    listarBitacora()
      .then((datos) => {
        if (activo) {
          setRegistros(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(mensajeDeError(fallo, 'No se pudo cargar la bitácora.'))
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
        titulo="Bitácora"
        descripcion="Registro de ingresos al sistema. Solo el Director tiene acceso."
      />

      {!esDirector ? (
        <EmptyState
          titulo="Sin acceso"
          descripcion="La bitácora está disponible únicamente para el Director."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              titulo="Ingresos"
              valor={String(registros.length)}
              detalle="Registrados"
              icono={ScrollText}
            />
            <StatCard
              titulo="Último ingreso"
              valor={
                registros[0]
                  ? formatearFechaHora(registros[0].fecha_creacion)
                  : '—'
              }
              detalle={registros[0]?.usuario ?? 'Sin registros'}
              icono={LogIn}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <ShieldAlert className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <TablaCard
            titulo="Registro de ingresos"
            descripcion={`${registros.length} eventos`}
          >
            {cargando ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Cargando bitácora…
              </p>
            ) : registros.length === 0 ? (
              <EmptyState
                titulo="Sin eventos"
                descripcion="Todavía no se registraron ingresos al sistema."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Usuario</TableHead>
                    <TableHead>Acción</TableHead>
                    <TableHead>IP</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {registros.map((registro) => (
                    <TableRow key={registro.bitacora_id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <IconoRecurso icono={LogIn} />
                          <span className="font-medium">
                            {registro.usuario ?? '—'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>Inicio de sesión</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {registro.ip}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatearFechaHora(registro.fecha_creacion)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TablaCard>
        </>
      )}
    </div>
  )
}
