import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Info } from 'lucide-react'
import { toast } from 'sonner'
import { useSesionStore } from '@/stores/sesionStore'
import { esquemaRegistro, type FormularioRegistro } from '@/lib/esquemas'
import { aplicarErroresDeCampo } from '@/lib/erroresFormulario'
import { mensajeDeError } from '@/utils/errores'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  onExito: () => void
  pie?: ReactNode
}

export function RegistroForm({ onExito, pie }: Props) {
  const registrarSolicitante = useSesionStore(
    (state) => state.registrarSolicitante,
  )
  const form = useForm<FormularioRegistro>({
    resolver: zodResolver(esquemaRegistro),
    mode: 'onChange',
    defaultValues: {
      ci: '',
      nombre: '',
      apellido: '',
      correo: '',
      rol: 'Docente',
      contrasenia: '',
      confirmacion: '',
    },
  })

  const enviar = async (datos: FormularioRegistro) => {
    try {
      await registrarSolicitante({
        ci: Number(datos.ci),
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        rol: datos.rol,
        contrasenia: datos.contrasenia,
        contrasenia_confirmation: datos.confirmacion,
      })
      toast.success('Cuenta creada')
      onExito()
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'nombre',
        'apellido',
        'correo',
        'rol',
        'contrasenia',
      ])

      if (!aplicado) {
        toast.error('No se pudo crear la cuenta', {
          description: mensajeDeError(
            fallo,
            'Revisa los datos e inténtalo de nuevo.',
          ),
        })
      }
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(enviar)} noValidate>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="size-4" />
            <AlertDescription>
              El rol Docente o Estudiante se elige al registrarse.
            </AlertDescription>
          </Alert>

          <FormField
            control={form.control}
            name="ci"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CI</FormLabel>
                <FormControl>
                  <Input
                    inputMode="numeric"
                    maxLength={9}
                    placeholder="Ej: 12345678"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Ana" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="apellido"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: Pérez" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="correo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Correo</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="nombre@tecnoweb.org.bo"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rol"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rol</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona tu rol" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Docente">Docente</SelectItem>
                    <SelectItem value="Estudiante">Estudiante</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="contrasenia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contraseña</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Mínimo 8 caracteres"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmacion"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirmar</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Repite la contraseña"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>

        <CardFooter className="mt-6 flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? 'Creando cuenta…'
              : 'Crear cuenta y continuar'}
          </Button>
          {pie}
        </CardFooter>
      </form>
    </Form>
  )
}
