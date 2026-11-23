import api from './client'
import type { Faq } from '@/types/catalogo'

export interface DatosFaq {
  pregunta: string
  respuesta: string
}

export async function listarFaqs(): Promise<Faq[]> {
  const { data } = await api.get<Faq[]>('/faqs')
  return data
}

export async function registrarFaq(datos: DatosFaq): Promise<Faq> {
  const { data } = await api.post<Faq>('/faqs', datos)
  return data
}

export async function guardarFaq(
  faq_id: number,
  datos: DatosFaq,
): Promise<Faq> {
  const { data } = await api.patch<Faq>(`/faqs/${faq_id}`, datos)
  return data
}

export async function desactivarFaq(faq_id: number): Promise<Faq> {
  const { data } = await api.patch<Faq>(`/faqs/${faq_id}/desactivar`)
  return data
}

export async function reactivarFaq(faq_id: number): Promise<Faq> {
  const { data } = await api.patch<Faq>(`/faqs/${faq_id}/reactivar`)
  return data
}
