import type { EstadoTicket } from '@/types/ticket'

export interface Periodo {
  desde: string
  hasta: string
}

export interface Indicador {
  promedio_horas: number
  tickets_medidos: number
  tickets_total: number
  tickets_excluidos: number
}

export interface ReporteTickets {
  periodo: Periodo
  total: number
  por_estado: Record<EstadoTicket, number>
  por_categoria: { categoria: string; total: number }[]
  por_tecnico: { tecnico: string; total: number }[]
}

export interface ReporteBot {
  periodo: Periodo
  total: number
  resueltas: number
  escaladas: number
  abiertas: number
  faq_mas_usadas: { faq: string; total: number }[]
}
