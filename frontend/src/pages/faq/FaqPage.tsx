import { useEffect, useState } from 'react'
import { AlertCircle, Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  desactivarFaq,
  listarFaqs,
  reactivarFaq,
} from '@/api/faq'
import type { Faq } from '@/types/catalogo'
import { mensajeDeError } from '@/utils/errores'
import { ConfirmarEstadoDialog } from '@/components/shared/ConfirmarEstadoDialog'
import { FaqForm } from '@/components/forms/FaqForm'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { TablaCard } from '@/components/shared/TablaCard'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { TablaFaq } from './TablaFaq'

interface ConfirmacionFaq {
  faq: Faq
  activo: boolean
}

export function FaqPage() {
  const [faqs, setFaqs] = useState<Faq[]>([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [dialogoAbierto, setDialogoAbierto] = useState(false)
  const [faqEditando, setFaqEditando] = useState<Faq | null>(null)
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
          setError(
            mensajeDeError(fallo, 'No se pudo cargar la base de conocimiento.'),
          )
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
    setDialogoAbierto(true)
  }

  const abrirEditar = (faq: Faq) => {
    setFaqEditando(faq)
    setDialogoAbierto(true)
  }

  const alGuardar = (guardada: Faq) => {
    setFaqs((previas) =>
      faqEditando
        ? previas.map((faq) =>
            faq.faq_id === guardada.faq_id ? guardada : faq,
          )
        : [...previas, guardada],
    )
    setDialogoAbierto(false)
  }

  const alternarEstado = async () => {
    if (!confirmacion) {
      return
    }

    setProcesando(true)

    try {
      const actualizada = confirmacion.activo
        ? await reactivarFaq(confirmacion.faq.faq_id)
        : await desactivarFaq(confirmacion.faq.faq_id)
      setFaqs((previas) =>
        previas.map((faq) =>
          faq.faq_id === actualizada.faq_id ? actualizada : faq,
        ),
      )
      toast.success(
        actualizada.activo ? 'FAQ reactivada' : 'FAQ desactivada',
      )
      setConfirmacion(null)
    } catch (fallo) {
      toast.error('No se pudo cambiar el estado', {
        description: mensajeDeError(fallo, 'Inténtalo de nuevo.'),
      })
      setConfirmacion(null)
    } finally {
      setProcesando(false)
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
        onOpenChange={setDialogoAbierto}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {faqEditando ? 'Editar FAQ' : 'Nueva FAQ'}
            </DialogTitle>
            <DialogDescription>
              La FAQ queda disponible para el bot según su estado.
            </DialogDescription>
          </DialogHeader>

          <FaqForm
            faq={faqEditando}
            onGuardado={alGuardar}
            onCancelar={() => setDialogoAbierto(false)}
          />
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
        cargando={procesando}
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => void alternarEstado()}
      />
    </div>
  )
}
