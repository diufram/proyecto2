import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { guardarUsuario } from '@/api/usuarios'
import type { Rol, Usuario } from '@/types/usuario'
import {
  esquemaEditarUsuario,
  type FormularioEditarUsuario,
} from '@/lib/esquemas'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface Props {
  usuario: Usuario
  roles: Rol[]
  onGuardado: (usuario: Usuario) => void
  onCancelar: () => void
}

export function EditarUsuarioForm({
  usuario,
  roles,
  onGuardado,
  onCancelar,
}: Props) {
  const form = useForm<FormularioEditarUsuario>({
    resolver: zodResolver(esquemaEditarUsuario),
    mode: 'onChange',
    defaultValues: {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rol_id: String(usuario.rol.rol_id),
    },
  })

  const guardar = async (datos: FormularioEditarUsuario) => {
    try {
      const actualizado = await guardarUsuario(usuario.ci, {
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        rol_id: Number(datos.rol_id),
      })
      toast.success('Usuario actualizado')
      onGuardado(actualizado)
    } catch (fallo) {
      const aplicado = aplicarErroresDeCampo(fallo, form.setError, [
        'nombre',
        'apellido',
        'correo',
        'rol_id',
      ])

      if (!aplicado) {
        toast.error('No se pudo guardar el usuario', {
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
        <div className="space-y-2">
          <label className="text-sm font-medium">CI</label>
          <Input value={usuario.ci} disabled readOnly />
        </div>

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

        <FormField
          control={form.control}
          name="rol_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rol</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un rol" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {roles.map((rol) => (
                    <SelectItem key={rol.rol_id} value={String(rol.rol_id)}>
                      {rol.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancelar}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  )
}
