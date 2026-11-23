import axios from 'axios'

interface RespuestaError {
  status?: 'fail' | 'error'
  data?: Record<string, string[]> | { message?: string } | string
  message?: string
  code?: number
}

function cuerpoDeError(error: unknown): RespuestaError | null {
  if (!axios.isAxiosError<RespuestaError>(error)) {
    return null
  }

  return error.response?.data ?? null
}

export function erroresDeCampo(error: unknown): Record<string, string> {
  const datos = cuerpoDeError(error)?.data

  if (!datos || typeof datos === 'string' || Array.isArray(datos)) {
    return {}
  }

  const entradas = Object.entries(datos).filter(([, valor]) =>
    Array.isArray(valor),
  )

  return Object.fromEntries(
    entradas.map(([campo, mensajes]) => [
      campo,
      (mensajes as string[])[0] ?? '',
    ]),
  )
}

export function mensajeDeError(
  error: unknown,
  porDefecto = 'Ocurrió un error. Inténtalo de nuevo.',
): string {
  const cuerpo = cuerpoDeError(error)

  if (!cuerpo) {
    return axios.isAxiosError(error) && error.request
      ? 'No se pudo conectar con el servidor.'
      : porDefecto
  }

  if (typeof cuerpo.data === 'string' && cuerpo.data.trim()) {
    return cuerpo.data
  }

  if (cuerpo.data && typeof cuerpo.data === 'object') {
    const primero = Object.values(cuerpo.data)
      .flat()
      .find((valor) => typeof valor === 'string')

    if (primero) {
      return primero
    }

    if (typeof cuerpo.data.message === 'string') {
      return cuerpo.data.message
    }
  }

  return cuerpo.message ?? porDefecto
}
