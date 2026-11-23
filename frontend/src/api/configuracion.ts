import api from './client'
import type { Contraste, Modo, Tema } from '@/stores/themeStore'

export interface Configuracion {
  configuracion_id: number
  tema: Tema
  modo: Modo
  contraste: Contraste
  tamano_fuente: number
  fecha_actualizacion: string | null
}

export interface DatosConfiguracion {
  tema: Tema
  modo: Modo
  contraste: Contraste
  tamano_fuente: number
}

export async function obtenerConfiguracion(): Promise<Configuracion> {
  const { data } = await api.get<Configuracion>('/configuracion')

  return {
    ...data,
    modo: data.modo === 'oscuro' ? 'oscuro' : 'claro',
  }
}

export async function guardarConfiguracion(
  datos: DatosConfiguracion,
): Promise<Configuracion> {
  const { data } = await api.patch<Configuracion>('/configuracion', datos)
  return data
}
