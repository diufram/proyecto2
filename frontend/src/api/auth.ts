import api, { csrfCookie } from './client'
import type { Usuario } from '@/types/usuario'

export interface RegistroSolicitanteDatos {
  nombre: string
  apellido: string
  correo: string
  rol: 'Docente' | 'Estudiante'
  contrasenia: string
  contrasenia_confirmation: string
}

export async function iniciarSesion(
  correo: string,
  contrasenia: string,
): Promise<Usuario> {
  await csrfCookie()
  const { data } = await api.post<Usuario>('/login', { correo, contrasenia })
  return data
}

export async function registrarSolicitante(
  datos: RegistroSolicitanteDatos,
): Promise<Usuario> {
  await csrfCookie()
  const { data } = await api.post<Usuario>('/registro-solicitante', datos)
  return data
}

export async function cerrarSesion(): Promise<void> {
  await api.post('/logout')
}

export async function obtenerSesion(): Promise<Usuario> {
  const { data } = await api.get<Usuario>('/me')
  return data
}
