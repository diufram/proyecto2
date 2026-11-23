import api from './client'
import { aTicket } from './tickets'
import type { TicketApi } from './tickets'
import type { Notificacion } from '@/types/notificacion'
import type { Indicador } from '@/types/reporte'
import type { EstadoTicket, Ticket } from '@/types/ticket'

export interface ResumenDashboard {
  total: number
  abiertos: number
  sin_asignar: number
  por_estado: Record<EstadoTicket, number>
  ultimos_tickets: Ticket[]
  indicadores?: {
    frt: Indicador
    mttr: Indicador
  }
  notificaciones?: Notificacion[]
}

interface RespuestaDashboard extends Omit<ResumenDashboard, 'ultimos_tickets'> {
  ultimos_tickets: TicketApi[]
}

export async function obtenerDashboard(): Promise<ResumenDashboard> {
  const { data } = await api.get<RespuestaDashboard>('/dashboard')

  return {
    ...data,
    ultimos_tickets: data.ultimos_tickets.map(aTicket),
  }
}
