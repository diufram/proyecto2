import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoginForm } from '@/components/forms/LoginForm'

interface EstadoNavegacion {
  desde?: { pathname: string; search: string }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const desde = (location.state as EstadoNavegacion | null)?.desde
  const destino = desde ? `${desde.pathname}${desde.search}` : '/'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
        <CardDescription>
          Ingresa con tu correo institucional.
        </CardDescription>
      </CardHeader>

      <LoginForm
        onExito={() => navigate(destino, { replace: true })}
        pie={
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
        }
      />
    </Card>
  )
}
