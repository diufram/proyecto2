import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Info } from 'lucide-react'
import { listarCategorias } from '@/api/categorias'
import { crearTicket } from '@/api/tickets'
import type { Categoria } from '@/types/catalogo'
import { useUsuarioActual } from '@/stores/authStore'
import { mensajeDeError } from '@/utils/errores'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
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
import { Textarea } from '@/components/ui/textarea'

export function NuevoTicketPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const usuario = useUsuarioActual()
  const conversacionId = Number(params.get('conversacion') ?? 0)
  const token = params.get('token')?.trim() ?? ''
  const [asunto, setAsunto] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [categoria, setCategoria] = useState('')
  const [errorCategorias, setErrorCategorias] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const puedeCrear =
    usuario.rol === 'Docente' || usuario.rol === 'Estudiante'

  useEffect(() => {
    let activo = true

    listarCategorias()
      .then((datos) => {
        if (!activo) {
          return
        }

        const activas = datos.filter((item) => item.activo)
        setCategorias(activas)
        setCategoria(String(activas[0]?.id ?? ''))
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

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setError('')

    if (!categoria) {
      setError('Selecciona una categoría.')
      return
    }

    setEnviando(true)

    try {
      const ticket = await crearTicket({
        conversacion_id: conversacionId,
        token,
        categoria_id: Number(categoria),
        asunto,
        descripcion,
      })
      navigate(`/tickets/${ticket.id}`)
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo crear el ticket.'))
    } finally {
      setEnviando(false)
    }
  }

  if (!conversacionId || !token) {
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
            Conversación #{conversacionId} · abierta desde el widget de Moodle.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={enviar} className="space-y-4">
            <Alert>
              <Info className="size-4" />
              <AlertDescription>
                La conversación queda vinculada a un único ticket.
              </AlertDescription>
            </Alert>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="ticket-conversacion">Conversación</Label>
              <Input
                id="ticket-conversacion"
                value={`Conversación #${conversacionId}`}
                readOnly
                disabled
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-categoria">Categoría</Label>
              {errorCategorias && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription>{errorCategorias}</AlertDescription>
                </Alert>
              )}
              <Select value={categoria} onValueChange={setCategoria}>
                <SelectTrigger id="ticket-categoria" className="w-full">
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-asunto">Asunto</Label>
              <Input
                id="ticket-asunto"
                minLength={5}
                maxLength={150}
                value={asunto}
                required
                onChange={(evento) => setAsunto(evento.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticket-descripcion">Descripción</Label>
              <Textarea
                id="ticket-descripcion"
                minLength={10}
                maxLength={2000}
                rows={5}
                value={descripcion}
                required
                onChange={(evento) => setDescripcion(evento.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={enviando}>
                {enviando ? 'Creando…' : 'Crear ticket'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
