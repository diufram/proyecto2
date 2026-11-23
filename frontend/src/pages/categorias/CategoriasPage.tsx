import { useEffect, useState } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  desactivarCategoria,
  listarCategorias,
  reactivarCategoria,
} from '@/api/categorias'
import type { Categoria } from '@/types/catalogo'
import { mensajeDeError } from '@/utils/errores'
import { CategoriaForm } from '@/components/forms/CategoriaForm'
import { ConfirmarEstadoDialog } from '@/components/shared/ConfirmarEstadoDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { TablaCategorias } from './TablaCategorias'

interface ConfirmacionCategoria {
  categoria: Categoria
  activo: boolean
}

const ordenar = (categorias: Categoria[]) =>
  [...categorias].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

export function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [categoriaEditando, setCategoriaEditando] =
    useState<Categoria | null>(null)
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
          setError(
            mensajeDeError(fallo, 'No se pudieron cargar las categorías.'),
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

  const abrirCrear = () => {
    setCategoriaEditando(null)
    setDialogoAbierto(true)
  }

  const abrirEditar = (categoria: Categoria) => {
    setCategoriaEditando(categoria)
    setDialogoAbierto(true)
  }

  const alGuardar = (guardada: Categoria) => {
    setCategorias((previas) =>
      ordenar(
        categoriaEditando
          ? previas.map((categoria) =>
              categoria.categoria_id === guardada.categoria_id
                ? guardada
                : categoria,
            )
          : [...previas, guardada],
      ),
    )
    setDialogoAbierto(false)
  }

  const alternarEstado = async () => {
    if (!confirmacion) {
      return
    }

    setProcesando(true)

    try {
      const actualizada = confirmacion.activo
        ? await reactivarCategoria(confirmacion.categoria.categoria_id)
        : await desactivarCategoria(confirmacion.categoria.categoria_id)
      setCategorias((previas) =>
        previas.map((categoria) =>
          categoria.categoria_id === actualizada.categoria_id ? actualizada : categoria,
        ),
      )
      toast.success(
        actualizada.activo ? 'Categoría reactivada' : 'Categoría desactivada',
      )
      setConfirmacion(null)
    } catch (fallo) {
      toast.error('No se pudo cambiar el estado', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
      setConfirmacion(null)
    } finally {
      setProcesando(false)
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
        onOpenChange={setDialogoAbierto}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {categoriaEditando ? 'Editar categoría' : 'Nueva categoría'}
            </DialogTitle>
            <DialogDescription>
              Las categorías inactivas no aparecen en los formularios.
            </DialogDescription>
          </DialogHeader>

          <CategoriaForm
            categoria={categoriaEditando}
            onGuardado={alGuardar}
            onCancelar={() => setDialogoAbierto(false)}
          />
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
        cargando={procesando}
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => void alternarEstado()}
      />
    </div>
  )
}
