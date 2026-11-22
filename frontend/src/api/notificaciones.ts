import api from './client'
import type { Notificacion } from '@/types/notificacion'

export async function listarNotificaciones(): Promise<Notificacion[]> {
  const { data } = await api.get<Notificacion[]>('/notificaciones')
  return data
}
