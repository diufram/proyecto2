import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { listarCategorias } from '@/api/categorias'
import type { Categoria } from '@/types/catalogo'
import { useUsuarioActual } from '@/stores/sesionStore'
import { mensajeDeError } from '@/utils/errores'
import { NuevoTicketForm } from '@/components/forms/NuevoTicketForm'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function NuevoTicketPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const usuario = useUsuarioActual()
  const conversacion_id = Number(params.get('conversacion_id') ?? 0)
  const token = params.get('token')?.trim() ?? ''
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [errorCategorias, setErrorCategorias] = useState('')

  const puedeCrear =
    usuario.rol.nombre === 'Docente' || usuario.rol.nombre === 'Estudiante'

  useEffect(() => {
    let activo = true

    listarCategorias()
      .then((datos) => {
        if (activo) {
          setCategorias(datos.filter((item) => item.activo))
        }
      })
      .catch((fallo) => {
        if (activo) {
          setErrorCategorias(
            mensajeDeError(fallo, 'No se pudieron cargar las categorías.'),
          )
        }
      })

    return () => {
      activo = false
    }
  }, [])

  if (!conversacion_id || !token) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Este formulario se abre desde el widget</CardTitle>
            <CardDescription>
              El ticket nace de una conversación iniciada en Moodle. No se crea
              directamente desde el panel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => navigate('/tickets')}>
              Ir a mis tickets
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!puedeCrear) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Alert variant="destructive">
          <AlertTitle>Acceso restringido</AlertTitle>
          <AlertDescription>
            Solo Docentes y Estudiantes pueden abrir un ticket desde una
            conversación.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="size-4" />
        Volver
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Crear ticket</CardTitle>
          <CardDescription>
            Conversación #{conversacion_id} · abierta desde el widget de Moodle.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NuevoTicketForm
            conversacion_id={conversacion_id}
            token={token}
            categorias={categorias}
            errorCategorias={errorCategorias}
            onCreado={(ticket_id) => navigate(`/tickets/${ticket_id}`)}
            onCancelar={() => navigate(-1)}
          />
        </CardContent>
      </Card>
    </div>
  )
}
