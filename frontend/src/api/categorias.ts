import api from './client'
import type { Categoria } from '@/types/catalogo'

export interface DatosCategoria {
  nombre: string
  descripcion: string
}

export async function listarCategorias(): Promise<Categoria[]> {
  const { data } = await api.get<Categoria[]>('/categorias')
  return data
}

export async function registrarCategoria(
  datos: DatosCategoria,
): Promise<Categoria> {
  const { data } = await api.post<Categoria>('/categorias', datos)
  return data
}

export async function guardarCategoria(
  id: number,
  datos: DatosCategoria,
): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${id}`, datos)
  return data
}

export async function desactivarCategoria(id: number): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${id}/desactivar`)
  return data
}

export async function reactivarCategoria(id: number): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${id}/reactivar`)
  return data
}
