import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Info } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { mensajeDeError } from '@/utils/errores'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface EstadoNavegacion {
  desde?: { pathname: string; search: string }
}

export function RegistroPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const registrarSolicitante = useAuthStore(
    (state) => state.registrarSolicitante,
  )
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [correo, setCorreo] = useState('')
  const [rol, setRol] = useState<'Docente' | 'Estudiante'>('Docente')
  const [contrasenia, setContrasenia] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const desde = (location.state as EstadoNavegacion | null)?.desde
  const destino = desde ? `${desde.pathname}${desde.search}` : '/tickets'

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setError('')

    if (contrasenia !== confirmacion) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setEnviando(true)

    try {
      await registrarSolicitante({
        nombre,
        apellido,
        correo,
        rol,
        contrasenia,
        contrasenia_confirmation: confirmacion,
      })
      navigate(destino, { replace: true })
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo crear la cuenta.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crear cuenta de solicitante</CardTitle>
        <CardDescription>
          Regístrate para continuar con la creación del ticket.
        </CardDescription>
      </CardHeader>

      <form onSubmit={enviar}>
        <CardContent className="space-y-4">
          <Alert>
            <Info className="size-4" />
            <AlertDescription>
              El rol Docente o Estudiante se elige al registrarse.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registro-nombre">Nombre</Label>
              <Input
                id="registro-nombre"
                minLength={2}
                maxLength={50}
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registro-apellido">Apellido</Label>
              <Input
                id="registro-apellido"
                minLength={2}
                maxLength={50}
                value={apellido}
                onChange={(evento) => setApellido(evento.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="registro-correo">Correo</Label>
            <Input
              id="registro-correo"
              type="email"
              maxLength={100}
              placeholder="nombre@tecnoweb.org.bo"
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="registro-rol">Rol</Label>
            <Select
              value={rol}
              onValueChange={(valor) =>
                setRol(valor as 'Docente' | 'Estudiante')
              }
            >
              <SelectTrigger id="registro-rol" className="w-full">
                <SelectValue placeholder="Selecciona tu rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Docente">Docente</SelectItem>
                <SelectItem value="Estudiante">Estudiante</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registro-contrasenia">Contraseña</Label>
              <Input
                id="registro-contrasenia"
                type="password"
                minLength={8}
                maxLength={72}
                value={contrasenia}
                onChange={(evento) => setContrasenia(evento.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="registro-confirmacion">Confirmar</Label>
              <Input
                id="registro-confirmacion"
                type="password"
                minLength={8}
                maxLength={72}
                value={confirmacion}
                onChange={(evento) => setConfirmacion(evento.target.value)}
                required
              />
            </div>
          </div>
        </CardContent>

        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta y continuar'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            ¿Ya tienes cuenta?{' '}
            <Link
              to="/login"
              state={location.state}
              className="underline underline-offset-4"
            >
              Inicia sesión
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
