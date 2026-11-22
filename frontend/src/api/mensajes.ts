import type { EmisorMensaje, MensajeTicket } from '@/types/ticket'

export interface AdjuntoApi {
  id: number
  nombre_original: string
  ruta: string
}

export interface MensajeApi {
  id: number
  emisor: EmisorMensaje
  contenido: string
  fecha_creacion: string
  adjunto?: AdjuntoApi | null
}

export const aMensaje = (mensaje: MensajeApi): MensajeTicket => ({
  id: mensaje.id,
  emisor: mensaje.emisor,
  contenido: mensaje.contenido,
  fecha_creacion: mensaje.fecha_creacion,
  adjunto: mensaje.adjunto?.nombre_original,
})
