import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { guardarFaq, registrarFaq } from '@/api/faq'
import type { Faq } from '@/types/catalogo'
import { esquemaFaq, type FormularioFaq } from '@/lib/esquemas'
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
  faq: Faq | null
  onGuardado: (faq: Faq) => void
  onCancelar: () => void
}

export function FaqForm({ faq, onGuardado, onCancelar }: Props) {
  const form = useForm<FormularioFaq>({
    resolver: zodResolver(esquemaFaq),
    mode: 'onChange',
    defaultValues: {
      pregunta: faq?.pregunta ?? '',
      respuesta: faq?.respuesta ?? '',
    },
  })

  const guardar = async (datos: FormularioFaq) => {
    try {
      if (faq) {
        const actualizada = await guardarFaq(faq.faq_id, datos)
        toast.success('FAQ actualizada')
        onGuardado(actualizada)
      } else {
        const nueva = await registrarFaq(datos)
        toast.success('FAQ registrada')
        onGuardado(nueva)
      }
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'pregunta',
        'respuesta',
      ])

      if (!aplicado) {
        toast.error('No se pudo guardar la FAQ', {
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
          name="pregunta"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pregunta</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: ¿Cómo recupero mi contraseña de Moodle?"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="respuesta"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Respuesta</FormLabel>
              <FormControl>
                <Textarea
                  rows={5}
                  placeholder="Escribe la respuesta que verá el solicitante"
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
              : faq
                ? 'Guardar'
                : 'Registrar'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
