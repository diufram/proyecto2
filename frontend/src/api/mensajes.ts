import type { EmisorMensaje, MensajeTicket } from '@/types/ticket'

export interface AdjuntoApi {
  adjunto_id: number
  nombre_original: string
  ruta: string
  url: string
}

export interface MensajeApi {
  mensaje_id: number
  emisor: EmisorMensaje
  contenido: string
  fecha_creacion: string
  adjunto?: AdjuntoApi | null
}

export const aMensaje = (mensaje: MensajeApi): MensajeTicket => ({
  mensaje_id: mensaje.mensaje_id,
  emisor: mensaje.emisor,
  contenido: mensaje.contenido,
  fecha_creacion: mensaje.fecha_creacion,
  adjunto: mensaje.adjunto
    ? { nombre: mensaje.adjunto.nombre_original, url: mensaje.adjunto.url }
    : undefined,
})
