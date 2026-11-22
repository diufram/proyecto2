import type { MensajeTicket } from '@/types/ticket'

export type EstadoConversacion = 'abierta' | 'resuelta' | 'escalada'

export interface Conversacion {
  id: number
  estado: EstadoConversacion
  faq: { id: number; pregunta: string } | null
  ticket_id: number | null
  fecha_creacion: string
  primer_mensaje?: string | null
  mensajes: MensajeTicket[]
}
