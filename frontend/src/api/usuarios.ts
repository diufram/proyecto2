import api from './client'
import type { RolResumen, UsuarioAdmin } from '@/types/usuario'

export interface NuevoTecnico {
  nombre: string
  apellido: string
  correo: string
  contrasenia: string
  contrasenia_confirmation: string
}

export interface EditarUsuario {
  nombre: string
  apellido: string
  correo: string
  rol_id: number
}

export async function listarSolicitantes(): Promise<UsuarioAdmin[]> {
  const { data } = await api.get<UsuarioAdmin[]>('/solicitantes')
  return data
}

export async function listarTecnicos(): Promise<UsuarioAdmin[]> {
  const { data } = await api.get<UsuarioAdmin[]>('/tecnicos')
  return data
}

export async function listarRoles(): Promise<RolResumen[]> {
  const { data } = await api.get<RolResumen[]>('/roles')
  return data
}

export async function registrarTecnico(
  datos: NuevoTecnico,
): Promise<UsuarioAdmin> {
  const { data } = await api.post<UsuarioAdmin>('/tecnicos', datos)
  return data
}

export async function guardarUsuario(
  id: number,
  datos: EditarUsuario,
): Promise<UsuarioAdmin> {
  const { data } = await api.patch<UsuarioAdmin>(`/usuarios/${id}`, datos)
  return data
}

export async function desactivarUsuario(id: number): Promise<UsuarioAdmin> {
  const { data } = await api.patch<UsuarioAdmin>(
    `/usuarios/${id}/desactivar`,
  )
  return data
}

export async function reactivarUsuario(id: number): Promise<UsuarioAdmin> {
  const { data } = await api.patch<UsuarioAdmin>(`/usuarios/${id}/reactivar`)
  return data
}
