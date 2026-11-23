import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { toast } from 'sonner'
import { adjuntarArchivo, responderTicket } from '@/api/tickets'
import {
  esquemaRespuesta,
  type FormularioRespuesta,
} from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { ZonaAdjuntar } from '@/components/shared/ZonaAdjuntar'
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

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(enviar)}
        className="space-y-3"
        noValidate
      >
        <FormField
          control={form.control}
          name="contenido"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  rows={3}
                  placeholder="Escribe una respuesta…"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <ZonaAdjuntar
          archivo={archivo}
          previewUrl={previewUrl}
          onSeleccionar={(seleccionado) => setArchivo(seleccionado)}
          onQuitar={() => setArchivo(null)}
          onError={setErrorArchivo}
        />

        {errorArchivo && (
          <p className="text-xs text-destructive" role="alert">
            {errorArchivo}
          </p>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={
              form.formState.isSubmitting || (!contenido.trim() && !archivo)
            }
          >
            <Send className="size-4" />
            {form.formState.isSubmitting ? 'Enviando…' : 'Enviar'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
