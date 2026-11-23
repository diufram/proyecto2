import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useSesionStore } from '@/stores/sesionStore'
import { esquemaLogin, type FormularioLogin } from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { Button } from '@/components/ui/button'
import { CardContent, CardFooter } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

interface Props {
  onExito: () => void
  pie?: ReactNode
}

export function LoginForm({ onExito, pie }: Props) {
  const iniciarSesion = useSesionStore((state) => state.iniciarSesion)
  const form = useForm<FormularioLogin>({
    resolver: zodResolver(esquemaLogin),
    mode: 'onChange',
    defaultValues: { correo: '', contrasenia: '' },
  })

  const enviar = async (datos: FormularioLogin) => {
    try {
      await iniciarSesion(datos.correo, datos.contrasenia)
      toast.success('Sesión iniciada')
      onExito()
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'correo',
        'contrasenia',
      ])

      if (!aplicado) {
        toast.error('No se pudo iniciar sesión', {
          description: mensajeDeError(
            fallo,
            'Correo o contraseña incorrectos.',
          ),
        })
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(enviar)} noValidate>
        <CardContent className="space-y-4">
          <FormField
            control={form.control}
            name="correo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Correo</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="director@tecnoweb.org.bo"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contrasenia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Tu contraseña"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>

        <CardFooter className="mt-6 flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? 'Ingresando…' : 'Entrar'}
          </Button>
          {pie}
        </CardFooter>
      </form>
    </Form>
  )
}
