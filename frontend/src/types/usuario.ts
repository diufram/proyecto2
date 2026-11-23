export type NombreRol = 'Director' | 'Técnico' | 'Docente' | 'Estudiante'

export interface Rol {
  rol_id: number
  nombre: NombreRol
  descripcion: string | null
}

export interface Usuario {
  ci: number
  nombre: string
  apellido: string
  correo: string
  rol: Rol
  activo: boolean
  fecha_creacion: string | null
}

export type Tecnico = Usuario

export type Solicitante = Usuario
