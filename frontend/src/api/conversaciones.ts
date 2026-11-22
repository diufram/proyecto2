import api from './client'
import { aMensaje } from './mensajes'
import type { MensajeApi } from './mensajes'
import type { Conversacion, EstadoConversacion } from '@/types/conversacion'

interface ConversacionApi {
  id: number
  estado: EstadoConversacion
  faq_id: number | null
  faq?: { id: number; pregunta: string } | null
  ticket_id: number | null
  fecha_creacion: string
  primer_mensaje?: string | null
  mensajes?: MensajeApi[]
}

const aConversacion = (conversacion: ConversacionApi): Conversacion => ({
  id: conversacion.id,
  estado: conversacion.estado,
  faq: conversacion.faq ?? null,
  ticket_id: conversacion.ticket_id,
  fecha_creacion: conversacion.fecha_creacion,
  primer_mensaje: conversacion.primer_mensaje ?? null,
  mensajes: (conversacion.mensajes ?? []).map(aMensaje),
})

export async function listarConversaciones(): Promise<Conversacion[]> {
  const { data } = await api.get<ConversacionApi[]>('/conversaciones')
  return data.map(aConversacion)
}

export async function verConversacion(id: number): Promise<Conversacion> {
  const { data } = await api.get<ConversacionApi>(`/conversaciones/${id}`)
  return aConversacion(data)
}
