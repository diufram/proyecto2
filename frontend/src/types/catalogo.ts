export interface Faq {
  id: number
  pregunta: string
  respuesta: string
  activo: boolean
  fecha_creacion: string
}

export interface Categoria {
  id: number
  nombre: string
  descripcion: string
  activo: boolean
  fecha_creacion: string
}
