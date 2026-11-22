import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'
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

interface EstadoNavegacion {
  desde?: { pathname: string; search: string }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const iniciarSesion = useAuthStore((state) => state.iniciarSesion)
  const [correo, setCorreo] = useState('')
  const [contrasenia, setContrasenia] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const desde = (location.state as EstadoNavegacion | null)?.desde
  const destino = desde ? `${desde.pathname}${desde.search}` : '/'

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setError('')
    setEnviando(true)

    try {
      await iniciarSesion(correo, contrasenia)
      navigate(destino, { replace: true })
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo iniciar sesión.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
        <CardDescription>
          Ingresa con tu correo institucional.
        </CardDescription>
      </CardHeader>

      <form onSubmit={enviar}>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="correo">Correo</Label>
            <Input
              id="correo"
              type="email"
              autoComplete="email"
              placeholder="director@tecnoweb.org.bo"
              value={correo}
              onChange={(evento) => setCorreo(evento.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contrasenia">Contraseña</Label>
            <Input
              id="contrasenia"
              type="password"
              autoComplete="current-password"
              value={contrasenia}
              onChange={(evento) => setContrasenia(evento.target.value)}
              required
            />
          </div>
        </CardContent>

        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Entrar'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            ¿No tienes cuenta?{' '}
            <Link
              to="/registro"
              state={location.state}
              className="underline underline-offset-4"
            >
              Regístrate como solicitante
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
