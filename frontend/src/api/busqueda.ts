import api from './client'
import { aTicket } from './tickets'
import type { TicketApi } from './tickets'
import type { Faq } from '@/types/catalogo'
import type { Ticket } from '@/types/ticket'

export interface ResultadosBusqueda {
  tickets: Ticket[]
  faqs: Faq[]
}

interface RespuestaBusqueda {
  tickets: TicketApi[]
  faqs: Faq[]
}

export async function buscarGlobal(
  consulta: string,
): Promise<ResultadosBusqueda> {
  const { data } = await api.get<RespuestaBusqueda>('/buscar', {
    params: { q: consulta },
  })

  return {
    tickets: data.tickets.map(aTicket),
    faqs: data.faqs,
  }
}
