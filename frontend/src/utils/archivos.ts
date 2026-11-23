export function formatearTamano(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

export const EXTENSIONES_IMAGEN = ['.jpg', '.jpeg', '.png', '.webp']

export const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024

export function errorDeImagen(archivo: File): string | null {
  const nombre = archivo.name.toLowerCase()
  const esImagen =
    TIPOS_IMAGEN.includes(archivo.type) ||
    EXTENSIONES_IMAGEN.some((extension) => nombre.endsWith(extension))

  if (!esImagen) {
    return 'Solo se permiten imágenes JPG, PNG o WEBP.'
  }

  if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
    return 'La imagen no puede superar los 5 MB.'
  }

  return null
}
