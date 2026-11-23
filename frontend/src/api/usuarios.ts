import api from './client'
import type { Rol, Solicitante, Tecnico, Usuario } from '@/types/usuario'

export interface NuevoTecnico {
  ci: number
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

export async function listarSolicitantes(): Promise<Solicitante[]> {
  const { data } = await api.get<Solicitante[]>('/solicitantes')
  return data
}

export async function listarTecnicos(): Promise<Tecnico[]> {
  const { data } = await api.get<Tecnico[]>('/tecnicos')
  return data
}

export async function listarRoles(): Promise<Rol[]> {
  const { data } = await api.get<Rol[]>('/roles')
  return data
}

export async function registrarTecnico(
  datos: NuevoTecnico,
): Promise<Tecnico> {
  const { data } = await api.post<Tecnico>('/tecnicos', datos)
  return data
}

export async function guardarUsuario(
  ci: number,
  datos: EditarUsuario,
): Promise<Usuario> {
  const { data } = await api.patch<Usuario>(`/usuarios/${ci}`, datos)
  return data
}

export async function desactivarUsuario(ci: number): Promise<Usuario> {
  const { data } = await api.patch<Usuario>(
    `/usuarios/${ci}/desactivar`,
  )
  return data
}

export async function reactivarUsuario(ci: number): Promise<Usuario> {
  const { data } = await api.patch<Usuario>(`/usuarios/${ci}/reactivar`)
  return data
}
