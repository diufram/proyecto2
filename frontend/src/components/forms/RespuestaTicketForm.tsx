import { useEffect, useMemo, useState, type DragEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'
import { adjuntarArchivo, responderTicket } from '@/api/tickets'
import {
  esquemaRespuesta,
  type FormularioRespuesta,
} from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { errorDeImagen } from '@/utils/archivos'
import { cn } from '@/lib/utils'
import { BotonAdjuntar } from '@/components/shared/BotonAdjuntar'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  ticket_id: number
  onEnviado: () => Promise<void> | void
}

export function RespuestaTicketForm({ ticket_id, onEnviado }: Props) {
  const [archivo, setArchivo] = useState<File | null>(null)
  const [errorArchivo, setErrorArchivo] = useState('')
  const [arrastrando, setArrastrando] = useState(false)
  const previewUrl = useMemo(
    () => (archivo ? URL.createObjectURL(archivo) : null),
    [archivo],
  )
  const form = useForm<FormularioRespuesta>({
    resolver: zodResolver(esquemaRespuesta),
    mode: 'onChange',
    defaultValues: { contenido: '' },
  })
  const contenido =
    useWatch({ control: form.control, name: 'contenido' }) || ''

  useEffect(
    () => () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    },
    [previewUrl],
  )

  const enviar = async (datos: FormularioRespuesta) => {
    const texto = datos.contenido.trim()

    if (!texto && !archivo) {
      form.setError('contenido', {
        type: 'manual',
        message: 'Escribe una respuesta o adjunta un archivo.',
      })
      return
    }

    try {
      const mensaje = await responderTicket(
        ticket_id,
        texto || 'Archivo adjunto',
      )
      form.reset({ contenido: '' })

      if (archivo) {
        try {
          await adjuntarArchivo(ticket_id, mensaje.mensaje_id, archivo)
          setArchivo(null)
          setErrorArchivo('')
        } catch (fallo) {
          const aplicado = aplicarErroresDeCampo(
            fallo,
            form.setError,
            ['contenido'],
          )

          if (!aplicado) {
            toast.error('El mensaje se envió, pero no se pudo adjuntar', {
              description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
            })
          }
        }
      }

      toast.success('Respuesta enviada')
      await onEnviado()
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'contenido',
      ])

      if (!aplicado) {
        toast.error('No se pudo enviar la respuesta', {
          description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
        })
      }
    }
  }

  const archivoSoltado = (evento: DragEvent<HTMLDivElement>) => {
    evento.preventDefault()
    setArrastrando(false)

    const seleccionado = evento.dataTransfer.files[0]

    if (!seleccionado) {
      return
    }

    const error = errorDeImagen(seleccionado)

    if (error) {
      setErrorArchivo(error)
      return
    }

    setErrorArchivo('')
    setArchivo(seleccionado)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(enviar)} noValidate>
        <div
          onDragOver={(evento) => {
            evento.preventDefault()
            setArrastrando(true)
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={archivoSoltado}
          className={cn(
            'flex items-end gap-1.5 rounded-xl border bg-background p-1.5 transition-colors',
            'focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20',
            arrastrando && 'border-primary bg-primary/5',
          )}
        >
          <BotonAdjuntar
            archivo={archivo}
            previewUrl={previewUrl}
            deshabilitado={form.formState.isSubmitting}
            onSeleccionar={setArchivo}
            onQuitar={() => setArchivo(null)}
            onError={setErrorArchivo}
          />

          <FormField
            control={form.control}
            name="contenido"
            render={({ field }) => (
              <FormItem className="flex-1 gap-0">
                <FormControl>
                  <Textarea
                    rows={1}
                    placeholder="Escribe una respuesta…"
                    className="max-h-40 min-h-9 resize-none border-0 bg-transparent px-1 py-2 shadow-none focus-visible:ring-0 dark:bg-transparent"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="icon"
            className="size-9 shrink-0 rounded-lg"
            aria-label="Enviar respuesta"
            title="Enviar"
            disabled={
              form.formState.isSubmitting || (!contenido.trim() && !archivo)
            }
          >
            {form.formState.isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
          </Button>
        </div>

        {errorArchivo && (
          <p
            className="mt-2 px-1 text-xs text-destructive"
            role="alert"
          >
            {errorArchivo}
          </p>
        )}
      </form>
    </Form>
  )
}
