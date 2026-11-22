import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import {
  desactivarFaq,
  guardarFaq,
  listarFaqs,
  reactivarFaq,
  registrarFaq,
} from '@/api/faq'
import type { Faq } from '@/types/catalogo'
import { mensajeDeError } from '@/utils/errores'
import { ConfirmarEstadoDialog } from '@/components/shared/ConfirmarEstadoDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TablaFaq } from './TablaFaq'

interface ConfirmacionFaq {
  faq: Faq
  activo: boolean
}

interface FormularioFaq {
  pregunta: string
  respuesta: string
}

const FORMULARIO_VACIO: FormularioFaq = {
  pregunta: '',
  respuesta: '',
}

export function FaqPage() {
  const [faqs, setFaqs] = useState<Faq[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [errorFormulario, setErrorFormulario] = useState('')
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [faqEditando, setFaqEditando] = useState<Faq | null>(null)
  const [formulario, setFormulario] =
    useState<FormularioFaq>(FORMULARIO_VACIO)
  const [confirmacion, setConfirmacion] =
    useState<ConfirmacionFaq | null>(null)

  useEffect(() => {
    let activo = true

    listarFaqs()
      .then((datos) => {
        if (activo) {
          setFaqs(datos)
        }
      })
      .catch((fallo) => {
        if (activo) {
          setError(mensajeDeError(fallo, 'No se pudo cargar la base de conocimiento.'))
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false)
        }
      })

    return () => {
      activo = false
    }
  }, [])

  const abrirCrear = () => {
    setFaqEditando(null)
    setFormulario(FORMULARIO_VACIO)
    setErrorFormulario('')
    setDialogoAbierto(true)
  }

  const abrirEditar = (faq: Faq) => {
    setFaqEditando(faq)
    setFormulario({ pregunta: faq.pregunta, respuesta: faq.respuesta })
    setErrorFormulario('')
    setDialogoAbierto(true)
  }

  const guardar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    setGuardando(true)
    setErrorFormulario('')

    try {
      if (faqEditando) {
        const actualizada = await guardarFaq(faqEditando.id, formulario)
        setFaqs((previas) =>
          previas.map((faq) =>
            faq.id === actualizada.id ? actualizada : faq,
          ),
        )
      } else {
        const nueva = await registrarFaq(formulario)
        setFaqs((previas) => [...previas, nueva])
      }

      setDialogoAbierto(false)
      setFormulario(FORMULARIO_VACIO)
    } catch (fallo) {
      setErrorFormulario(mensajeDeError(fallo, 'No se pudo guardar la FAQ.'))
    } finally {
      setGuardando(false)
    }
  }

  const alternarEstado = async () => {
    if (!confirmacion) {
      return
    }

    setGuardando(true)

    try {
      const actualizada = confirmacion.activo
        ? await reactivarFaq(confirmacion.faq.id)
        : await desactivarFaq(confirmacion.faq.id)
      setFaqs((previas) =>
        previas.map((faq) =>
          faq.id === actualizada.id ? actualizada : faq,
        ),
      )
      setConfirmacion(null)
    } catch (fallo) {
      setError(mensajeDeError(fallo, 'No se pudo cambiar el estado.'))
      setConfirmacion(null)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Preguntas frecuentes"
        descripcion="Base de conocimiento que consulta el bot."
      >
        <Button onClick={abrirCrear}>
          <Plus className="size-4" />
          Nueva FAQ
        </Button>
      </PageHeader>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <TablaCard
        titulo="Listado de preguntas"
        descripcion={`${faqs.length} FAQ`}
      >
        {cargando ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Cargando preguntas…
          </p>
        ) : faqs.length === 0 ? (
          <EmptyState
            titulo="Sin preguntas"
            descripcion="Aún no hay FAQ registradas para el bot."
          />
        ) : (
          <TablaFaq
            faqs={faqs}
            onEditar={abrirEditar}
            onAlternarEstado={(faq) =>
              setConfirmacion({ faq, activo: !faq.activo })
            }
          />
        )}
      </TablaCard>

      <Dialog
        open={dialogoAbierto}
        onOpenChange={(abierto) => {
          setDialogoAbierto(abierto)
          if (!abierto) {
            setErrorFormulario('')
          }
        }}
      >
        <DialogContent>
          <form onSubmit={guardar} className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {faqEditando ? 'Editar FAQ' : 'Nueva FAQ'}
              </DialogTitle>
              <DialogDescription>
                La FAQ queda disponible para el bot según su estado.
              </DialogDescription>
            </DialogHeader>

            {errorFormulario && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>{errorFormulario}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="faq-pregunta">Pregunta</Label>
              <Input
                id="faq-pregunta"
                minLength={5}
                maxLength={200}
                value={formulario.pregunta}
                required
                onChange={(evento) =>
                  setFormulario({
                    ...formulario,
                    pregunta: evento.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="faq-respuesta">Respuesta</Label>
              <Textarea
                id="faq-respuesta"
                minLength={10}
                maxLength={1000}
                rows={5}
                value={formulario.respuesta}
                required
                onChange={(evento) =>
                  setFormulario({
                    ...formulario,
                    respuesta: evento.target.value,
                  })
                }
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={guardando}>
                {guardando
                  ? 'Guardando…'
                  : faqEditando
                    ? 'Guardar'
                    : 'Registrar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmarEstadoDialog
        abierto={confirmacion !== null}
        titulo={
          confirmacion?.activo ? 'Reactivar FAQ' : 'Desactivar FAQ'
        }
        descripcion={
          confirmacion
            ? `La FAQ “${confirmacion.faq.pregunta}” ${
                confirmacion.activo
                  ? 'volverá a estar disponible para el bot.'
                  : 'dejará de estar disponible para el bot.'
              }`
            : ''
        }
        textoConfirmar={confirmacion?.activo ? 'Reactivar' : 'Desactivar'}
        peligro={confirmacion ? !confirmacion.activo : false}
        cargando={guardando}
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => void alternarEstado()}
      />
    </div>
  )
}
