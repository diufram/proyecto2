export type Rol = 'Director' | 'Técnico' | 'Docente' | 'Estudiante'

export interface RolResumen {
  id: number
  nombre: Rol
}

export interface Usuario {
  id: number
  nombre: string
  apellido: string
  correo: string
  rol: Rol
}

export interface UsuarioAdmin {
  id: number
  nombre: string
  apellido: string
  correo: string
  rol: RolResumen
  activo: boolean
  fecha_creacion: string
}
