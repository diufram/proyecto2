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
  categoria_id: number,
  datos: DatosCategoria,
): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${categoria_id}`, datos)
  return data
}

export async function desactivarCategoria(categoria_id: number): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${categoria_id}/desactivar`)
  return data
}

export async function reactivarCategoria(categoria_id: number): Promise<Categoria> {
  const { data } = await api.patch<Categoria>(`/categorias/${categoria_id}/reactivar`)
  return data
}
