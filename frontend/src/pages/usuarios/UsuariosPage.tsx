import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import {
  desactivarUsuario,
  guardarUsuario,
  listarRoles,
  listarSolicitantes,
  listarTecnicos,
  reactivarUsuario,
  registrarTecnico,
} from '@/api/usuarios'
import type { RolResumen, UsuarioAdmin } from '@/types/usuario'
import { mensajeDeError } from '@/utils/errores'
import { formatearFecha } from '@/utils/fechas'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { TablaUsuarios } from './TablaUsuarios'

interface UsuariosPageProps {
  tipo: 'solicitantes' | 'tecnicos'
}

interface FormularioUsuario {
  nombre: string
  apellido: string
  correo: string
  rolId: number
}

interface ConfirmacionUsuario {
  usuario: UsuarioAdmin
  activo: boolean
}

interface FormularioTecnico {
  nombre: string
  apellido: string
  correo: string
  contrasenia: string
  confirmacion: string
}

const FORMULARIO_TECNICO: FormularioTecnico = {
  nombre: '',
  apellido: '',
  correo: '',
  contrasenia: '',
  confirmacion: '',
}

export function UsuariosPage({ tipo }: UsuariosPageProps) {
  const esTecnicos = tipo === 'tecnicos'
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([])
  const [roles, setRoles] = useState<RolResumen[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [errorFormulario, setErrorFormulario] = useState('')
  const [verUsuario, setVerUsuario] = useState<UsuarioAdmin | null>(null)
  const [editarUsuario, setEditarUsuario] = useState<UsuarioAdmin | null>(null)
  const [registrarAbierto, setRegistrarAbierto] = useState(false)
  const [confirmacion, setConfirmacion] =
    useState<ConfirmacionUsuario | null>(null)
  const [formEditar, setFormEditar] = useState<FormularioUsuario>({
    nombre: '',
    apellido: '',
    correo: '',
    rolId: 3,
  })
  const [formTecnico, setFormTecnico] =
    useState<FormularioTecnico>(FORMULARIO_TECNICO)

  useEffect(() => {
    let activo = true

    const listado = esTecnicos ? listarTecnicos() : listarSolicitantes()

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
  }, [esTecnicos])

  const abrirEditar = (usuario: UsuarioAdmin) => {
    setErrorFormulario('')
    setFormEditar({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rolId: usuario.rol.id,
    })
    setEditarUsuario(usuario)
  }

  const actualizarUsuario = (actualizado: UsuarioAdmin) => {
    setUsuarios((previos) =>
      previos.map((usuario) =>
        usuario.id === actualizado.id ? actualizado : usuario,
      ),
    )
  }

  const guardarEdicion = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    if (!editarUsuario) {
      return
    }

    setGuardando(true)
    setErrorFormulario('')

    try {
      const actualizado = await guardarUsuario(editarUsuario.id, {
        nombre: formEditar.nombre,
        apellido: formEditar.apellido,
        correo: formEditar.correo,
        rol_id: formEditar.rolId,
      })
      actualizarUsuario(actualizado)
      setEditarUsuario(null)
    } catch (fallo) {
      setErrorFormulario(mensajeDeError(fallo, 'No se pudo guardar el usuario.'))
    } finally {
      setGuardando(false)
    }
  }

  const guardarTecnico = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setErrorFormulario('')

    if (formTecnico.contrasenia !== formTecnico.confirmacion) {
      setErrorFormulario('Las contraseñas no coinciden.')
      return
    }

    setGuardando(true)

    try {
      const nuevo = await registrarTecnico({
        nombre: formTecnico.nombre,
        apellido: formTecnico.apellido,
        correo: formTecnico.correo,
        contrasenia: formTecnico.contrasenia,
        contrasenia_confirmation: formTecnico.confirmacion,
      })
      setUsuarios((previos) => [...previos, nuevo])
      setFormTecnico(FORMULARIO_TECNICO)
      setRegistrarAbierto(false)
    } catch (fallo) {
      setErrorFormulario(
        mensajeDeError(fallo, 'No se pudo registrar el técnico.'),
      )
    } finally {
      setGuardando(false)
    }
  }

  const aplicarCambioEstado = async () => {
    if (!confirmacion) {
      return
    }

    setGuardando(true)

    try {
      const actualizado = confirmacion.activo
        ? await reactivarUsuario(confirmacion.usuario.id)
        : await desactivarUsuario(confirmacion.usuario.id)
      actualizarUsuario(actualizado)
      setConfirmacion(null)
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo cambiar el estado.'))
      setConfirmacion(null)
    } finally {
      setGuardando(false)
    }
  }

  const titulo = esTecnicos ? 'Técnicos' : 'Solicitantes'
  const descripcion = esTecnicos
    ? 'Técnicos registrados para atender tickets.'
    : 'Docentes y estudiantes registrados en el sistema.'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader titulo={titulo} descripcion={descripcion}>
        {esTecnicos && (
          <Button
            onClick={() => {
              setErrorFormulario('')
              setRegistrarAbierto(true)
            }}
          >
            <Plus className="size-4" />
            Registrar técnico
          </Button>
        )}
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
            descripcion={
              esTecnicos
                ? 'Aún no hay técnicos registrados.'
                : 'Aún no hay docentes ni estudiantes registrados.'
            }
          />
        ) : (
          <TablaUsuarios
            usuarios={usuarios}
            onVer={setVerUsuario}
            onEditar={abrirEditar}
            onAlternarEstado={(usuario) =>
              setConfirmacion({ usuario, activo: !usuario.activo })
            }
          />
        )}
      </TablaCard>

      <Dialog
        open={verUsuario !== null}
        onOpenChange={(abierto) => !abierto && setVerUsuario(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {verUsuario?.nombre} {verUsuario?.apellido}
            </DialogTitle>
            <DialogDescription>{verUsuario?.correo}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Rol</p>
              {verUsuario ? <RolBadge rol={verUsuario.rol.nombre} /> : '—'}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Estado</p>
              <Chip color={verUsuario?.activo ? 'emerald' : 'slate'}>
                {verUsuario?.activo ? 'Activo' : 'Inactivo'}
              </Chip>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Registrado</p>
              <p className="text-sm font-medium">
                {verUsuario?.fecha_creacion
                  ? formatearFecha(verUsuario.fecha_creacion)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ID</p>
              <p className="text-sm font-medium">{verUsuario?.id}</p>
            </div>
          </div>

          <Separator />

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cerrar</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editarUsuario !== null}
        onOpenChange={(abierto) => {
          if (!abierto) {
            setEditarUsuario(null)
            setErrorFormulario('')
          }
        }}
      >
        <DialogContent>
          <form onSubmit={guardarEdicion} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Editar usuario</DialogTitle>
              <DialogDescription>
                Actualiza los datos de la cuenta.
              </DialogDescription>
            </DialogHeader>

            {errorFormulario && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{errorFormulario}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="editar-nombre">Nombre</Label>
              <Input
                id="editar-nombre"
                value={formEditar.nombre}
                minLength={2}
                maxLength={50}
                required
                onChange={(evento) =>
                  setFormEditar({
                    ...formEditar,
                    nombre: evento.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editar-apellido">Apellido</Label>
              <Input
                id="editar-apellido"
                value={formEditar.apellido}
                minLength={2}
                maxLength={50}
                required
                onChange={(evento) =>
                  setFormEditar({
                    ...formEditar,
                    apellido: evento.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editar-correo">Correo</Label>
              <Input
                id="editar-correo"
                type="email"
                maxLength={100}
                value={formEditar.correo}
                required
                onChange={(evento) =>
                  setFormEditar({
                    ...formEditar,
                    correo: evento.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="editar-rol">Rol</Label>
              <Select
                value={String(formEditar.rolId)}
                onValueChange={(valor) =>
                  setFormEditar({ ...formEditar, rolId: Number(valor) })
                }
              >
                <SelectTrigger id="editar-rol" className="w-full">
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((rol) => (
                    <SelectItem key={rol.id} value={String(rol.id)}>
                      {rol.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {esTecnicos && (
        <Dialog
          open={registrarAbierto}
          onOpenChange={(abierto) => {
            setRegistrarAbierto(abierto)
            if (!abierto) {
              setErrorFormulario('')
            }
          }}
        >
          <DialogContent>
            <form onSubmit={guardarTecnico} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Registrar técnico</DialogTitle>
                <DialogDescription>
                  La cuenta se crea activa con rol Técnico.
                </DialogDescription>
              </DialogHeader>

              {errorFormulario && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{errorFormulario}</AlertDescription>
                </Alert>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tecnico-nombre">Nombre</Label>
                  <Input
                    id="tecnico-nombre"
                    minLength={2}
                    maxLength={50}
                    value={formTecnico.nombre}
                    required
                    onChange={(evento) =>
                      setFormTecnico({
                        ...formTecnico,
                        nombre: evento.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tecnico-apellido">Apellido</Label>
                  <Input
                    id="tecnico-apellido"
                    minLength={2}
                    maxLength={50}
                    value={formTecnico.apellido}
                    required
                    onChange={(evento) =>
                      setFormTecnico({
                        ...formTecnico,
                        apellido: evento.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tecnico-correo">Correo</Label>
                <Input
                  id="tecnico-correo"
                  type="email"
                  maxLength={100}
                  value={formTecnico.correo}
                  required
                  onChange={(evento) =>
                    setFormTecnico({
                      ...formTecnico,
                      correo: evento.target.value,
                    })
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tecnico-contrasenia">Contraseña</Label>
                  <Input
                    id="tecnico-contrasenia"
                    type="password"
                    minLength={8}
                    maxLength={72}
                    value={formTecnico.contrasenia}
                    required
                    onChange={(evento) =>
                      setFormTecnico({
                        ...formTecnico,
                        contrasenia: evento.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tecnico-confirmacion">Confirmar</Label>
                  <Input
                    id="tecnico-confirmacion"
                    type="password"
                    minLength={8}
                    maxLength={72}
                    value={formTecnico.confirmacion}
                    required
                    onChange={(evento) =>
                      setFormTecnico({
                        ...formTecnico,
                        confirmacion: evento.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Cancelar
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={guardando}>
                  {guardando ? 'Registrando…' : 'Registrar'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      <ConfirmarEstadoDialog
        abierto={confirmacion !== null}
        titulo={
          confirmacion?.activo ? 'Reactivar usuario' : 'Desactivar usuario'
        }
        descripcion={
          confirmacion
            ? `${confirmacion.usuario.nombre} ${confirmacion.usuario.apellido} ${
                confirmacion.activo
                  ? 'podrá iniciar sesión nuevamente.'
                  : 'no podrá iniciar sesión.'
              }`
            : ''
        }
        textoConfirmar={confirmacion?.activo ? 'Reactivar' : 'Desactivar'}
        peligro={confirmacion ? !confirmacion.activo : false}
        cargando={guardando}
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => void aplicarCambioEstado()}
      />
    </div>
  )
}
