import api from './client'
import type { Indicador } from '@/types/reporte'

interface FrtApi {
  promedio_horas: number
  tickets_medidos: number
  tickets_sin_respuesta: number
  tickets_total: number
}

interface MttrApi {
  promedio_horas: number
  tickets_medidos: number
  tickets_sin_resolver: number
  tickets_total: number
}

export async function obtenerFrt(): Promise<Indicador> {
  const { data } = await api.get<FrtApi>('/indicadores/frt')

  return {
    promedio_horas: data.promedio_horas,
    tickets_medidos: data.tickets_medidos,
    tickets_excluidos: data.tickets_sin_respuesta,
    tickets_total: data.tickets_total,
  }
}

export async function obtenerMttr(): Promise<Indicador> {
  const { data } = await api.get<MttrApi>('/indicadores/mttr')

  return {
    promedio_horas: data.promedio_horas,
    tickets_medidos: data.tickets_medidos,
    tickets_excluidos: data.tickets_sin_resolver,
    tickets_total: data.tickets_total,
  }
}
