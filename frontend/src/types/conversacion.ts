import type { MensajeTicket } from '@/types/ticket'

export type EstadoConversacion = 'abierta' | 'resuelta' | 'escalada'

export interface Conversacion {
  conversacion_id: number
  estado: EstadoConversacion
  faq: { faq_id: number; pregunta: string } | null
  ticket_id: number | null
  fecha_creacion: string | null
  primer_mensaje?: string | null
  mensajes: MensajeTicket[]
}
