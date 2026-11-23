import { useEffect, useState } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  desactivarUsuario,
  listarRoles,
  listarTecnicos,
  reactivarUsuario,
} from '@/api/usuarios'
import type { Rol, Tecnico } from '@/types/usuario'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
import { EditarUsuarioForm } from '@/components/forms/EditarUsuarioForm'
import { TecnicoForm } from '@/components/forms/TecnicoForm'
import { PageHeader } from '@/components/shared/PageHeader'
import { Chip } from '@/components/shared/Chip'
import { ConfirmarEstadoDialog } from '@/components/shared/ConfirmarEstadoDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { RolBadge } from '@/components/shared/RolBadge'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { TablaTecnicos } from './TablaTecnicos'

type SeleccionUsuario =
  | { abierto: false }
  | { abierto: true; usuario: Tecnico }

type ConfirmacionUsuario =
  | { abierto: false }
  | { abierto: true; usuario: Tecnico; activo: boolean }

export function TecnicosPage() {
  const [usuarios, setUsuarios] = useState<Tecnico[]>([])
  const [roles, setRoles] = useState<Rol[]>([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [detalle, setDetalle] = useState<SeleccionUsuario>({ abierto: false })
  const [edicion, setEdicion] = useState<SeleccionUsuario>({ abierto: false })
  const [registrarAbierto, setRegistrarAbierto] = useState(false)
  const [confirmacion, setConfirmacion] = useState<ConfirmacionUsuario>({
    abierto: false,
  })

  useEffect(() => {
    let activo = true

    const listado = listarTecnicos()

    Promise.all([listado, listarRoles()])
      .then(([lista, rolesApi]) => {
        if (!activo) {
          return
        }

        setUsuarios(lista)
        setRoles(rolesApi)
      })
      .catch((fallo) => {
        if (activo) {
          setError(
            mensajeDeError(fallo, 'No se pudo cargar el listado de usuarios.'),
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
  }, [])

  const abrirEditar = (usuario: Tecnico) => {
    setEdicion({ abierto: true, usuario })
  }

  const abrirRegistrar = () => {
    setRegistrarAbierto(true)
  }

  const actualizarUsuario = (actualizado: Tecnico) => {
    setUsuarios((previos) =>
      previos.map((usuario) =>
        usuario.ci === actualizado.ci ? actualizado : usuario,
      ),
    )
  }

  const aplicarCambioEstado = async () => {
    if (!confirmacion.abierto) {
      return
    }

    setProcesando(true)

    try {
      const actualizado = confirmacion.activo
        ? await reactivarUsuario(confirmacion.usuario.ci)
        : await desactivarUsuario(confirmacion.usuario.ci)
      actualizarUsuario(actualizado)
      toast.success(
        actualizado.activo ? 'Usuario reactivado' : 'Usuario desactivado',
      )
      setConfirmacion({ abierto: false })
    } catch (fallo) {
      toast.error('No se pudo cambiar el estado', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
      setConfirmacion({ abierto: false })
    } finally {
      setProcesando(false)
    }
  }

  const titulo = 'Técnicos'
  const descripcion = 'Técnicos registrados para atender tickets.'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader titulo={titulo} descripcion={descripcion}>
        <Button onClick={abrirRegistrar}>
          <Plus className="size-4" />
          Registrar técnico
        </Button>
      </PageHeader>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <TablaCard
        titulo="Listado"
        descripcion={`${usuarios.length} registros`}
      >
        {cargando ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando usuarios…
          </p>
        ) : usuarios.length === 0 ? (
          <EmptyState
            titulo="Sin registros"
            descripcion="Aún no hay técnicos registrados."
          />
        ) : (
          <TablaTecnicos
            usuarios={usuarios}
            onVer={(usuario) => setDetalle({ abierto: true, usuario })}
            onEditar={abrirEditar}
            onAlternarEstado={(usuario) =>
              setConfirmacion({
                abierto: true,
                usuario,
                activo: !usuario.activo,
              })
            }
          />
        )}
      </TablaCard>

      <Dialog
        open={detalle.abierto}
        onOpenChange={(abierto) => !abierto && setDetalle({ abierto: false })}
      >
        <DialogContent>
          {detalle.abierto && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {detalle.usuario.nombre} {detalle.usuario.apellido}
                </DialogTitle>
                <DialogDescription>{detalle.usuario.correo}</DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Rol</p>
                  <RolBadge rol={detalle.usuario.rol.nombre} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Estado</p>
                  <Chip color={detalle.usuario.activo ? 'emerald' : 'slate'}>
                    {detalle.usuario.activo ? 'Activo' : 'Inactivo'}
                  </Chip>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Registrado</p>
                  <p className="text-sm font-medium">
                    {formatearFecha(detalle.usuario.fecha_creacion)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">CI</p>
                  <p className="text-sm font-medium">
                    {detalle.usuario.ci}
                  </p>
                </div>
              </div>

              <Separator />

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cerrar</Button>
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={edicion.abierto}
        onOpenChange={(abierto) => !abierto && setEdicion({ abierto: false })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar usuario</DialogTitle>
            <DialogDescription>
              Actualiza los datos de la cuenta.
            </DialogDescription>
          </DialogHeader>

          {edicion.abierto && (
            <EditarUsuarioForm
              usuario={edicion.usuario}
              roles={roles}
              onGuardado={(actualizado) => {
                actualizarUsuario(actualizado)
                setEdicion({ abierto: false })
              }}
              onCancelar={() => setEdicion({ abierto: false })}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={registrarAbierto} onOpenChange={setRegistrarAbierto}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar técnico</DialogTitle>
              <DialogDescription>
                La cuenta se crea activa con rol Técnico.
              </DialogDescription>
            </DialogHeader>

            <TecnicoForm
              onGuardado={(nuevo) => {
                setUsuarios((previos) => [...previos, nuevo])
                setRegistrarAbierto(false)
              }}
              onCancelar={() => setRegistrarAbierto(false)}
            />
        </DialogContent>
      </Dialog>

      <ConfirmarEstadoDialog
        abierto={confirmacion.abierto}
        titulo={
          confirmacion.abierto && confirmacion.activo
            ? 'Reactivar usuario'
            : 'Desactivar usuario'
        }
        descripcion={
          confirmacion.abierto
            ? `${confirmacion.usuario.nombre} ${confirmacion.usuario.apellido} ${
                confirmacion.activo
                  ? 'podrá iniciar sesión nuevamente.'
                  : 'no podrá iniciar sesión.'
              }`
            : ''
        }
        textoConfirmar={
          confirmacion.abierto && confirmacion.activo
            ? 'Reactivar'
            : 'Desactivar'
        }
        peligro={confirmacion.abierto && !confirmacion.activo}
        cargando={procesando}
        onCancelar={() => setConfirmacion({ abierto: false })}
        onConfirmar={() => void aplicarCambioEstado()}
      />
    </div>
  )
}
