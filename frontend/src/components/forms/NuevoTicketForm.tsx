import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Info } from 'lucide-react'
import { toast } from 'sonner'
import { crearTicket } from '@/api/tickets'
import type { Categoria } from '@/types/catalogo'
import { esquemaTicket, type FormularioTicket } from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  conversacion_id: number
  token: string
  categorias: Categoria[]
  errorCategorias: string
  onCreado: (ticket_id: number) => void
  onCancelar: () => void
}

export function NuevoTicketForm({
  conversacion_id,
  token,
  categorias,
  errorCategorias,
  onCreado,
  onCancelar,
}: Props) {
  const form = useForm<FormularioTicket>({
    resolver: zodResolver(esquemaTicket),
    mode: 'onChange',
    defaultValues: {
      categoria_id: '',
      titulo: '',
      descripcion: '',
    },
  })

  useEffect(() => {
    if (categorias.length > 0 && !form.getValues('categoria_id')) {
      form.setValue('categoria_id', String(categorias[0].categoria_id))
    }
  }, [categorias, form])

  const enviar = async (datos: FormularioTicket) => {
    try {
      const ticket = await crearTicket({
        conversacion_id,
        token,
        categoria_id: Number(datos.categoria_id),
        titulo: datos.titulo,
        descripcion: datos.descripcion,
      })
      toast.success('Ticket creado')
      onCreado(ticket.ticket_id)
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'categoria_id',
        'titulo',
        'descripcion',
      ])

      if (!aplicado) {
        toast.error('No se pudo crear el ticket', {
          description: mensajeDeError(fallo, 'Revisa los datos.'),
        })
      }
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(enviar)}
        className="space-y-4"
        noValidate
      >
        <Alert>
          <Info className="size-4" />
          <AlertDescription>
            La conversación queda vinculada a un único ticket.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <p className="text-sm font-medium">Conversación</p>
          <Input
            value={`Conversación #${conversacion_id}`}
            readOnly
            disabled
          />
        </div>

        {errorCategorias && (
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{errorCategorias}</AlertDescription>
          </Alert>
        )}

        <FormField
          control={form.control}
          name="categoria_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoría</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona una categoría" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categorias.map((item) => (
                    <SelectItem
                      key={item.categoria_id}
                      value={String(item.categoria_id)}
                    >
                      {item.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="titulo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Asunto</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ej: No puedo entregar la tarea de Base de Datos"
                  {...field}
                />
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
                  rows={5}
                  placeholder="Describe el problema, cuándo ocurrió y qué esperabas que pasara"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creando…' : 'Crear ticket'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
