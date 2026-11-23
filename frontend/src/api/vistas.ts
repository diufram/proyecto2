import api from './client'

export interface ConteoVistas {
  pagina: string
  total: number
}

export async function contarVistas(pagina: string): Promise<ConteoVistas> {
  const { data } = await api.get<ConteoVistas>('/vistas', {
    params: { pagina },
  })

  return data
}

export async function registrarVista(pagina: string): Promise<ConteoVistas> {
  const { data } = await api.post<ConteoVistas>('/vistas', { pagina })
  return data
}
