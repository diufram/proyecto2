import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RegistroForm } from '@/components/forms/RegistroForm'

interface EstadoNavegacion {
  desde?: { pathname: string; search: string }
}

export function RegistroPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const desde = (location.state as EstadoNavegacion | null)?.desde
  const destino = desde ? `${desde.pathname}${desde.search}` : '/tickets'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Crear cuenta de solicitante</CardTitle>
        <CardDescription>
          Regístrate para continuar con la creación del ticket.
        </CardDescription>
      </CardHeader>

      <RegistroForm
        onExito={() => navigate(destino, { replace: true })}
        pie={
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
        }
      />
    </Card>
  )
}
