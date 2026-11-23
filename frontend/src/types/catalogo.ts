export interface Faq {
  faq_id: number
  pregunta: string
  respuesta: string
  activo: boolean
  fecha_creacion: string | null
}

export interface Categoria {
  categoria_id: number
  nombre: string
  descripcion: string
  activo: boolean
  fecha_creacion: string | null
}
