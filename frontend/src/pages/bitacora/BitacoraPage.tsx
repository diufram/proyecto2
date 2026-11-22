import type { LucideIcon } from 'lucide-react'
import {
  Eye,
  LogIn,
  LogOut,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { BITACORA } from '@/mocks/bitacora'
import { useUsuarioActual } from '@/stores/authStore'
import type { AccionBitacora } from '@/types/bitacora'
import { formatearFechaHora } from '@/utils/fechas'
import { Chip } from '@/components/shared/Chip'
import { EmptyState } from '@/components/shared/EmptyState'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatCard } from '@/components/shared/StatCard'
import { TablaCard } from '@/components/shared/TablaCard'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const ACCIONES: Record<
  AccionBitacora,
  { etiqueta: string; icono: LucideIcon }
> = {
  login: { etiqueta: 'Inicio de sesión', icono: LogIn },
  logout: { etiqueta: 'Cierre de sesión', icono: LogOut },
  acceso: { etiqueta: 'Acceso', icono: Eye },
  accion: { etiqueta: 'Acción', icono: ShieldCheck },
}

export function BitacoraPage() {
  const usuario = useUsuarioActual()
  const esDirector = usuario.rol === 'Director'
  const loginsExitosos = BITACORA.filter(
    (registro) =>
      registro.accion === 'login' && registro.resultado === 'exito',
  ).length
  const fallos = BITACORA.filter(
    (registro) => registro.resultado === 'fallo',
  ).length

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Bitácora"
        descripcion="Registro de accesos y acciones sensibles. Solo el Director tiene acceso."
      />

      {!esDirector ? (
        <EmptyState
          titulo="Sin acceso"
          descripcion="La bitácora está disponible únicamente para el Director."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              titulo="Eventos"
              valor={String(BITACORA.length)}
              detalle="Registrados"
              icono={ScrollText}
            />
            <StatCard
              titulo="Inicios de sesión"
              valor={String(loginsExitosos)}
              detalle="Exitosos"
              icono={LogIn}
            />
            <StatCard
              titulo="Intentos fallidos"
              valor={String(fallos)}
              detalle="Credenciales inválidas"
              icono={ShieldAlert}
            />
          </div>

          <TablaCard
            titulo="Registro de actividad"
            descripcion={`${BITACORA.length} eventos`}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Evento</TableHead>
                  <TableHead>Resultado</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead>Recurso</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {BITACORA.map((registro) => {
                  const accion = ACCIONES[registro.accion]

                  return (
                    <TableRow key={registro.id}>
                      <TableCell className="max-w-md">
                        <div className="flex items-center gap-3">
                          <IconoRecurso icono={accion.icono} />
                          <div className="flex min-w-0 flex-col">
                            <span className="font-medium">
                              {accion.etiqueta}
                            </span>
                            <span className="line-clamp-1 text-xs text-muted-foreground">
                              {registro.usuario ?? registro.correo ?? '—'} ·{' '}
                              {registro.detalle}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Chip
                          color={
                            registro.resultado === 'exito' ? 'emerald' : 'red'
                          }
                        >
                          {registro.resultado === 'exito' ? 'Éxito' : 'Fallo'}
                        </Chip>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {registro.ip}
                      </TableCell>
                      <TableCell className="max-w-48 truncate font-mono text-xs text-muted-foreground">
                        {registro.recurso}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatearFechaHora(registro.fecha_creacion)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TablaCard>
        </>
      )}
    </div>
  )
}
