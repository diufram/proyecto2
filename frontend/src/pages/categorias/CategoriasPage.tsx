import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import {
  desactivarCategoria,
  guardarCategoria,
  listarCategorias,
  reactivarCategoria,
  registrarCategoria,
} from '@/api/categorias'
import type { Categoria } from '@/types/catalogo'
import { mensajeDeError } from '@/utils/errores'
import { ConfirmarEstadoDialog } from '@/components/shared/ConfirmarEstadoDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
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
import { Textarea } from '@/components/ui/textarea'
import { TablaCategorias } from './TablaCategorias'

interface ConfirmacionCategoria {
  categoria: Categoria
  activo: boolean
}

interface FormularioCategoria {
  nombre: string
  descripcion: string
}

const FORMULARIO_VACIO: FormularioCategoria = {
  nombre: '',
  descripcion: '',
}

const ordenar = (categorias: Categoria[]) =>
  [...categorias].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

export function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [errorFormulario, setErrorFormulario] = useState('')
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [categoriaEditando, setCategoriaEditando] =
    useState<Categoria | null>(null)
  const [formulario, setFormulario] =
    useState<FormularioCategoria>(FORMULARIO_VACIO)
  const [confirmacion, setConfirmacion] =
    useState<ConfirmacionCategoria | null>(null)

  useEffect(() => {
    let activo = true

    listarCategorias()
      .then((datos) => {
        if (activo) {
          setCategorias(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(mensajeDeError(fallo, 'No se pudieron cargar las categorías.'))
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

  const abrirCrear = () => {
    setCategoriaEditando(null)
    setFormulario(FORMULARIO_VACIO)
    setErrorFormulario('')
    setDialogoAbierto(true)
  }

  const abrirEditar = (categoria: Categoria) => {
    setCategoriaEditando(categoria)
    setFormulario({
      nombre: categoria.nombre,
      descripcion: categoria.descripcion,
    })
    setErrorFormulario('')
    setDialogoAbierto(true)
  }

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setGuardando(true)
    setErrorFormulario('')

    try {
      if (categoriaEditando) {
        const actualizada = await guardarCategoria(
          categoriaEditando.id,
          formulario,
        )
        setCategorias((previas) =>
          ordenar(
            previas.map((categoria) =>
              categoria.id === actualizada.id ? actualizada : categoria,
            ),
          ),
        )
      } else {
        const nueva = await registrarCategoria(formulario)
        setCategorias((previas) => ordenar([...previas, nueva]))
      }

      setDialogoAbierto(false)
      setFormulario(FORMULARIO_VACIO)
    } catch (fallo) {
      setErrorFormulario(
        mensajeDeError(fallo, 'No se pudo guardar la categoría.'),
      )
    } finally {
      setGuardando(false)
    }
  }

  const alternarEstado = async () => {
    if (!confirmacion) {
      return
    }

    setGuardando(true)

    try {
      const actualizada = confirmacion.activo
        ? await reactivarCategoria(confirmacion.categoria.id)
        : await desactivarCategoria(confirmacion.categoria.id)
      setCategorias((previas) =>
        previas.map((categoria) =>
          categoria.id === actualizada.id ? actualizada : categoria,
        ),
      )
      setConfirmacion(null)
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo cambiar el estado.'))
      setConfirmacion(null)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Categorías"
        descripcion="Clasificación de los tickets del sistema."
      >
        <Button onClick={abrirCrear}>
          <Plus className="size-4" />
          Nueva categoría
        </Button>
      </PageHeader>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <TablaCard
        titulo="Listado de categorías"
        descripcion={`${categorias.length} categorías`}
      >
        {cargando ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando categorías…
          </p>
        ) : categorias.length === 0 ? (
          <EmptyState
            titulo="Sin categorías"
            descripcion="Aún no hay categorías registradas."
          />
        ) : (
          <TablaCategorias
            categorias={categorias}
            onEditar={abrirEditar}
            onAlternarEstado={(categoria) =>
              setConfirmacion({ categoria, activo: !categoria.activo })
            }
          />
        )}
      </TablaCard>

      <Dialog
        open={dialogoAbierto}
        onOpenChange={(abierto) => {
          setDialogoAbierto(abierto)
          if (!abierto) {
            setErrorFormulario('')
          }
        }}
      >
        <DialogContent>
          <form onSubmit={guardar} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {categoriaEditando ? 'Editar categoría' : 'Nueva categoría'}
              </DialogTitle>
              <DialogDescription>
                Las categorías inactivas no aparecen en los formularios.
              </DialogDescription>
            </DialogHeader>

            {errorFormulario && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{errorFormulario}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="categoria-nombre">Nombre</Label>
              <Input
                id="categoria-nombre"
                minLength={3}
                maxLength={60}
                value={formulario.nombre}
                required
                onChange={(evento) =>
                  setFormulario({
                    ...formulario,
                    nombre: evento.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoria-descripcion">Descripción</Label>
              <Textarea
                id="categoria-descripcion"
                maxLength={200}
                rows={3}
                value={formulario.descripcion}
                onChange={(evento) =>
                  setFormulario({
                    ...formulario,
                    descripcion: evento.target.value,
                  })
                }
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={guardando}>
                {guardando
                  ? 'Guardando…'
                  : categoriaEditando
                    ? 'Guardar'
                    : 'Registrar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmarEstadoDialog
        abierto={confirmacion !== null}
        titulo={
          confirmacion?.activo
            ? 'Reactivar categoría'
            : 'Desactivar categoría'
        }
        descripcion={
          confirmacion
            ? `La categoría “${confirmacion.categoria.nombre}” ${
                confirmacion.activo
                  ? 'volverá a aparecer en los formularios.'
                  : 'dejará de aparecer en los formularios.'
              }`
            : ''
        }
        textoConfirmar={confirmacion?.activo ? 'Reactivar' : 'Desactivar'}
        peligro={confirmacion ? !confirmacion.activo : false}
        cargando={guardando}
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => void alternarEstado()}
      />
    </div>
  )
}
