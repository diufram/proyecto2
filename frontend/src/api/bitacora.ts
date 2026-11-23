import api from './client'
import type { RegistroBitacora } from '@/types/bitacora'

export async function listarBitacora(): Promise<RegistroBitacora[]> {
  const { data } = await api.get<RegistroBitacora[]>('/bitacora')
  return data
}
