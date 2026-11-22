import api from './client'
import type { ReporteBot, ReporteTickets } from '@/types/reporte'

export interface PeriodoParams {
  desde?: string
  hasta?: string
}

export async function obtenerReporteTickets(
  params?: PeriodoParams,
): Promise<ReporteTickets> {
  const { data } = await api.get<ReporteTickets>('/reportes/tickets', {
    params,
  })
  return data
}

export async function obtenerReporteBot(
  params?: PeriodoParams,
): Promise<ReporteBot> {
  const { data } = await api.get<ReporteBot>('/reportes/bot', { params })
  return data
}
