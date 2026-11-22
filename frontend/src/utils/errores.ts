import axios from 'axios'

interface RespuestaError {
  message?: string
  errors?: Record<string, string[]>
}

export function mensajeDeError(
  error: unknown,
  porDefecto = 'Ocurrió un error. Inténtalo de nuevo.',
): string {
  if (!axios.isAxiosError<RespuestaError>(error)) {
    return porDefecto
  }

  const errores = error.response?.data?.errors
  const primero = errores ? Object.values(errores)[0]?.[0] : undefined

  return (
    primero ??
    error.response?.data?.message ??
    (error.request ? 'No se pudo conectar con el servidor.' : porDefecto)
  )
}
