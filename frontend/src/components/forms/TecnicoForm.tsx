import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { registrarTecnico } from '@/api/usuarios'
import type { Tecnico } from '@/types/usuario'
import { esquemaTecnico, type FormularioTecnico } from '@/lib/esquemas'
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

interface Props {
  onGuardado: (tecnico: Tecnico) => void
  onCancelar: () => void
}

export function TecnicoForm({ onGuardado, onCancelar }: Props) {
  const form = useForm<FormularioTecnico>({
    resolver: zodResolver(esquemaTecnico),
    mode: 'onChange',
    defaultValues: {
      ci: '',
      nombre: '',
      apellido: '',
      correo: '',
      contrasenia: '',
      confirmacion: '',
    },
  })

  const guardar = async (datos: FormularioTecnico) => {
    try {
      const nuevo = await registrarTecnico({
        ci: Number(datos.ci),
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        contrasenia: datos.contrasenia,
        contrasenia_confirmation: datos.confirmacion,
      })
      toast.success('Técnico registrado')
      onGuardado(nuevo)
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'nombre',
        'apellido',
        'correo',
        'contrasenia',
      ])

      if (!aplicado) {
        toast.error('No se pudo registrar el técnico', {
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
                  placeholder="usuario@tecnoweb.org.bo"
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

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Registrando…' : 'Registrar'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
