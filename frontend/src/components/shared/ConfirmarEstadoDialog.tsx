import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ConfirmarEstadoDialogProps {
  abierto: boolean
  titulo: string
  descripcion: string
  textoConfirmar: string
  peligro?: boolean
  cargando?: boolean
  onCancelar: () => void
  onConfirmar: () => void
}

export function ConfirmarEstadoDialog({
  abierto,
  titulo,
  descripcion,
  textoConfirmar,
  peligro = false,
  cargando = false,
  onCancelar,
  onConfirmar,
}: ConfirmarEstadoDialogProps) {
  return (
    <Dialog open={abierto} onOpenChange={(valor) => !valor && onCancelar()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{descripcion}</DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="outline" onClick={onCancelar} disabled={cargando}>
            Cancelar
          </Button>
          <Button
            variant={peligro ? 'destructive' : 'default'}
            onClick={onConfirmar}
            disabled={cargando}
          >
            {cargando ? 'Procesando…' : textoConfirmar}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
