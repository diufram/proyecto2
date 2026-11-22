import { FAQS } from '@/mocks/faq'
import { TICKETS } from '@/mocks/tickets'
import type { Faq } from '@/types/catalogo'
import type { Ticket } from '@/types/ticket'
import type { Usuario } from '@/types/usuario'

export interface ResultadosBusqueda {
  tickets: Ticket[]
  faqs: Faq[]
}

function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function puedeVerTicket(ticket: Ticket, usuario: Usuario) {
  if (usuario.rol === 'Director') {
    return true
  }

  if (usuario.rol === 'Técnico') {
    return ticket.tecnico?.id === usuario.id
  }

  return ticket.solicitante.id === usuario.id
}

export function buscarGlobal(
  consulta: string,
  usuario: Usuario,
): ResultadosBusqueda {
  const termino = normalizar(consulta.trim())

  if (termino.length < 3) {
    return { tickets: [], faqs: [] }
  }

  const tickets = TICKETS.filter(
    (ticket) =>
      puedeVerTicket(ticket, usuario) &&
      [ticket.asunto, ticket.descripcion, ticket.categoria].some((valor) =>
        normalizar(valor).includes(termino),
      ),
  )

  const faqs = FAQS.filter(
    (faq) =>
      faq.activo &&
      [faq.pregunta, faq.respuesta].some((valor) =>
        normalizar(valor).includes(termino),
      ),
  )

  return { tickets, faqs }
}
