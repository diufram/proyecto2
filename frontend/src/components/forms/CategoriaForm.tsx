import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { guardarCategoria, registrarCategoria } from '@/api/categorias'
import type { Categoria } from '@/types/catalogo'
import { esquemaCategoria, type FormularioCategoria } from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  categoria: Categoria | null
  onGuardado: (categoria: Categoria) => void
  onCancelar: () => void
}

export function CategoriaForm({
  categoria,
  onGuardado,
  onCancelar,
}: Props) {
  const form = useForm<FormularioCategoria>({
    resolver: zodResolver(esquemaCategoria),
    mode: 'onChange',
    defaultValues: {
      nombre: categoria?.nombre ?? '',
      descripcion: categoria?.descripcion ?? '',
    },
  })

  const guardar = async (datos: FormularioCategoria) => {
    try {
      if (categoria) {
        const actualizada = await guardarCategoria(
          categoria.categoria_id,
          datos,
        )
        toast.success('Categoría actualizada')
        onGuardado(actualizada)
      } else {
        const nueva = await registrarCategoria(datos)
        toast.success('Categoría registrada')
        onGuardado(nueva)
      }
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'nombre',
        'descripcion',
      ])

      if (!aplicado) {
        toast.error('No se pudo guardar la categoría', {
          description: mensajeDeError(fallo, 'Revisa los datos.'),
        })
      }
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(guardar)}
        className="space-y-4"
        noValidate
      >
        <FormField
          control={form.control}
          name="nombre"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Acceso a Moodle" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="descripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción</FormLabel>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder="Qué incidencias agrupa esta categoría"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? 'Guardando…'
              : categoria
                ? 'Guardar'
                : 'Registrar'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
