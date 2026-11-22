import { useRef, useState } from 'react'
import { ImagePlus, UploadCloud, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatearTamano } from '@/utils/archivos'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const MAX_BYTES = 5 * 1024 * 1024
const TIPOS = ['image/jpeg', 'image/png', 'image/webp']
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp']

interface ZonaAdjuntarProps {
  archivo: File | null
  previewUrl: string | null
  onSeleccionar: (archivo: File) => void
  onQuitar: () => void
  onError: (mensaje: string) => void
}

export function ZonaAdjuntar({
  archivo,
  previewUrl,
  onSeleccionar,
  onQuitar,
  onError,
}: ZonaAdjuntarProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [arrastrando, setArrastrando] = useState(false)

  const validar = (seleccionado: File) => {
    const nombre = seleccionado.name.toLowerCase()
    const esImagen =
      TIPOS.includes(seleccionado.type) ||
      EXTENSIONES.some((extension) => nombre.endsWith(extension))

    if (!esImagen) {
      onError('Solo se permiten imágenes JPG, PNG o WEBP.')
      return
    }

    if (seleccionado.size > MAX_BYTES) {
      onError('La imagen no puede superar los 5 MB.')
      return
    }

    onError('')
    onSeleccionar(seleccionado)
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={archivo ? 'Cambiar imagen adjunta' : 'Adjuntar imagen'}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
          evento.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(evento) => {
        evento.preventDefault()
        setArrastrando(true)
      }}
      onDragLeave={() => setArrastrando(false)}
      onDrop={(evento) => {
        evento.preventDefault()
        setArrastrando(false)

        const seleccionado = evento.dataTransfer.files[0]
        if (seleccionado) {
          validar(seleccionado)
        }
      }}
      className={cn(
        'relative h-40 cursor-pointer overflow-hidden border-2 border-dashed shadow-none transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        arrastrando
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50 hover:bg-muted/40',
      )}
    >
      {archivo && previewUrl && (
        <>
          <img
            src={previewUrl}
            alt={`Vista previa de ${archivo.name}`}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        </>
      )}

      <CardContent className="relative flex h-full flex-col items-center justify-center px-4 py-4 text-center">
        {archivo && previewUrl ? (
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-3 text-left text-white">
            <ImagePlus className="size-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{archivo.name}</p>
              <p className="text-xs text-white/80">
                {formatearTamano(archivo.size)} · Haz clic para cambiar
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              aria-label="Quitar imagen"
              onClick={(evento) => {
                evento.stopPropagation()
                onQuitar()
              }}
            >
              <X className="size-4" />
            </Button>
          </div>
        ) : (
          <>
            <UploadCloud className="size-5 text-muted-foreground" />
            <p className="text-sm font-medium">
              Arrastra una imagen o haz clic para seleccionar
            </p>
            <p className="text-xs text-muted-foreground">
              JPG, PNG o WEBP · máximo 5 MB
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={(evento) => {
                evento.stopPropagation()
                inputRef.current?.click()
              }}
            >
              Seleccionar imagen
            </Button>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(evento) => {
            const seleccionado = evento.target.files?.[0]
            if (seleccionado) {
              validar(seleccionado)
            }
            evento.target.value = ''
          }}
        />
      </CardContent>
    </Card>
  )
}
