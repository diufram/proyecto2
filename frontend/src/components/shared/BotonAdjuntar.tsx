import { useRef, type ChangeEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { errorDeImagen } from '@/utils/archivos'
import { Button } from '@/components/ui/button'

interface Props {
  archivo: File | null
  previewUrl: string | null
  deshabilitado?: boolean
  onSeleccionar: (archivo: File) => void
  onQuitar: () => void
  onError: (mensaje: string) => void
}

export function BotonAdjuntar({
  archivo,
  previewUrl,
  deshabilitado = false,
  onSeleccionar,
  onQuitar,
  onError,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)

  const abrirSelector = () => inputRef.current?.click()

  const seleccionar = (evento: ChangeEvent<HTMLInputElement>) => {
    const seleccionado = evento.target.files?.[0]

    if (seleccionado) {
      const error = errorDeImagen(seleccionado)

      if (error) {
        onError(error)
      } else {
        onError('')
        onSeleccionar(seleccionado)
      }
    }

    evento.target.value = ''
  }

  return (
    <div className="relative shrink-0">
      {archivo && previewUrl ? (
        <>
          <button
            type="button"
            onClick={abrirSelector}
            disabled={deshabilitado}
            className="relative size-9 overflow-hidden rounded-lg border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
            aria-label="Cambiar imagen adjunta"
            title={`${archivo.name} · Cambiar imagen`}
          >
            <img
              src={previewUrl}
              alt={`Vista previa de ${archivo.name}`}
              className="size-full object-cover"
            />
          </button>
          <button
            type="button"
            onClick={onQuitar}
            disabled={deshabilitado}
            className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-xs transition-colors hover:text-foreground disabled:opacity-60"
            aria-label="Quitar imagen adjunta"
          >
            <X className="size-3" />
          </button>
        </>
      ) : (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={abrirSelector}
          disabled={deshabilitado}
          className="size-9 rounded-lg text-muted-foreground hover:text-foreground"
          aria-label="Adjuntar imagen"
          title="Adjuntar imagen"
        >
          <ImagePlus className="size-5" />
        </Button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="hidden"
        onChange={seleccionar}
      />
    </div>
  )
}
