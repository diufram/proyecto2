import api from './client'
import { aMensaje } from './mensajes'
import type { MensajeApi } from './mensajes'
import type { EstadoTicket, Ticket } from '@/types/ticket'

interface TicketApi {
  id: number
  asunto: string
  descripcion: string
  estado: EstadoTicket
  categoria: { id: number; nombre: string }
  conversacion_id: number
  solicitante: {
    id: number
    nombre: string
    apellido: string
    correo: string
  }
  tecnico: { id: number; nombre: string; apellido: string } | null
  fecha_creacion: string
  fecha_resuelto: string | null
  conversacion?: {
    id: number
    estado: string
    mensajes: MensajeApi[]
  }
}

export interface NuevoTicketDatos {
  conversacion_id: number
  token: string
  categoria_id: number
  asunto: string
  descripcion: string
}

const aTicket = (ticket: TicketApi): Ticket => ({
  id: ticket.id,
  asunto: ticket.asunto,
  descripcion: ticket.descripcion,
  estado: ticket.estado,
  categoria: ticket.categoria.nombre,
  conversacion_id: ticket.conversacion_id,
  solicitante: ticket.solicitante,
  tecnico: ticket.tecnico,
  fecha_creacion: ticket.fecha_creacion,
  fecha_resuelto: ticket.fecha_resuelto,
  mensajes: (ticket.conversacion?.mensajes ?? []).map(aMensaje),
})

export async function listarTickets(): Promise<Ticket[]> {
  const { data } = await api.get<TicketApi[]>('/tickets')
  return data.map(aTicket)
}

export async function verTicket(id: number): Promise<Ticket> {
  const { data } = await api.get<TicketApi>(`/tickets/${id}`)
  return aTicket(data)
}

export async function crearTicket(datos: NuevoTicketDatos): Promise<Ticket> {
  const { data } = await api.post<TicketApi>('/tickets', datos)
  return aTicket(data)
}

export async function asignarTicket(
  id: number,
  tecnicoId: number,
): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${id}/asignar`, {
    tecnico_id: tecnicoId,
  })
  return aTicket(data)
}

export async function responderTicket(
  id: number,
  contenido: string,
): Promise<{ id: number }> {
  const { data } = await api.post<MensajeApi>(`/tickets/${id}/mensajes`, {
    contenido,
  })
  return { id: data.id }
}

export async function adjuntarArchivo(
  id: number,
  mensajeId: number,
  archivo: File,
): Promise<void> {
  const formulario = new FormData()
  formulario.append('mensaje_id', String(mensajeId))
  formulario.append('archivo', archivo)

  await api.post(`/tickets/${id}/adjuntos`, formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export async function resolverTicket(id: number): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${id}/resolver`)
  return aTicket(data)
}

export async function cerrarTicket(id: number): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${id}/cerrar`)
  return aTicket(data)
}
