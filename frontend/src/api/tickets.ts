import api from './client'
import { aMensaje } from './mensajes'
import type { MensajeApi } from './mensajes'
import type { EstadoTicket, Ticket } from '@/types/ticket'

export interface TicketApi {
  ticket_id: number
  titulo: string
  descripcion: string
  estado: EstadoTicket
  categoria: { categoria_id: number; nombre: string }
  conversacion_id: number
  solicitante: {
    ci: number
    nombre: string
    apellido: string
    correo: string
  }
  tecnico: { ci: number; nombre: string; apellido: string } | null
  fecha_asignacion: string | null
  fecha_creacion: string | null
  fecha_resuelto: string | null
  conversacion?: {
    conversacion_id: number
    estado: string
    mensajes: MensajeApi[]
  }
}

export interface NuevoTicketDatos {
  conversacion_id: number
  token: string
  categoria_id: number
  titulo: string
  descripcion: string
}

export const aTicket = (ticket: TicketApi): Ticket => ({
  ticket_id: ticket.ticket_id,
  titulo: ticket.titulo,
  descripcion: ticket.descripcion,
  estado: ticket.estado,
  categoria: ticket.categoria.nombre,
  conversacion_id: ticket.conversacion_id,
  solicitante: ticket.solicitante,
  tecnico: ticket.tecnico,
  fecha_asignacion: ticket.fecha_asignacion,
  fecha_creacion: ticket.fecha_creacion,
  fecha_resuelto: ticket.fecha_resuelto,
  mensajes: (ticket.conversacion?.mensajes ?? []).map(aMensaje),
})

export async function listarTickets(): Promise<Ticket[]> {
  const { data } = await api.get<TicketApi[]>('/tickets')
  return data.map(aTicket)
}

export async function verTicket(ticket_id: number): Promise<Ticket> {
  const { data } = await api.get<TicketApi>(`/tickets/${ticket_id}`)
  return aTicket(data)
}

export async function crearTicket(datos: NuevoTicketDatos): Promise<Ticket> {
  const { data } = await api.post<TicketApi>('/tickets', datos)
  return aTicket(data)
}

export async function asignarTicket(
  ticket_id: number,
  tecnico_ci: number,
): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${ticket_id}/asignar`, {
    tecnico_ci,
  })
  return aTicket(data)
}

export async function responderTicket(
  ticket_id: number,
  contenido: string,
): Promise<{ mensaje_id: number }> {
  const { data } = await api.post<MensajeApi>(`/tickets/${ticket_id}/mensajes`, {
    contenido,
  })
  return { mensaje_id: data.mensaje_id }
}

export async function adjuntarArchivo(
  ticket_id: number,
  mensaje_id: number,
  archivo: File,
): Promise<void> {
  const formulario = new FormData()
  formulario.append('mensaje_id', String(mensaje_id))
  formulario.append('archivo', archivo)

  await api.post(`/tickets/${ticket_id}/adjuntos`, formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export async function resolverTicket(ticket_id: number): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${ticket_id}/resolver`)
  return aTicket(data)
}

export async function cerrarTicket(ticket_id: number): Promise<Ticket> {
  const { data } = await api.patch<TicketApi>(`/tickets/${ticket_id}/cerrar`)
  return aTicket(data)
}
