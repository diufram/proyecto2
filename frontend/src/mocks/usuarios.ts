import type { RolResumen, UsuarioAdmin } from '@/types/usuario'

export const ROLES: RolResumen[] = [
  { id: 1, nombre: 'Director' },
  { id: 2, nombre: 'Técnico' },
  { id: 3, nombre: 'Docente' },
  { id: 4, nombre: 'Estudiante' },
]

export const SOLICITANTES: UsuarioAdmin[] = [
  {
    id: 5,
    nombre: 'Ana',
    apellido: 'Pérez',
    correo: 'ana.perez@tecnoweb.org.bo',
    rol: ROLES[2],
    activo: true,
    fecha_creacion: '2026-11-10',
  },
  {
    id: 6,
    nombre: 'Luis',
    apellido: 'Mamani',
    correo: 'luis.mamani@tecnoweb.org.bo',
    rol: ROLES[3],
    activo: true,
    fecha_creacion: '2026-11-12',
  },
  {
    id: 7,
    nombre: 'Carla',
    apellido: 'Rojas',
    correo: 'carla.rojas@tecnoweb.org.bo',
    rol: ROLES[2],
    activo: true,
    fecha_creacion: '2026-11-14',
  },
  {
    id: 8,
    nombre: 'Diego',
    apellido: 'Quispe',
    correo: 'diego.quispe@tecnoweb.org.bo',
    rol: ROLES[3],
    activo: false,
    fecha_creacion: '2026-11-15',
  },
  {
    id: 9,
    nombre: 'María',
    apellido: 'Vargas',
    correo: 'maria.vargas@tecnoweb.org.bo',
    rol: ROLES[2],
    activo: true,
    fecha_creacion: '2026-11-18',
  },
]

export const TECNICOS: UsuarioAdmin[] = [
  {
    id: 2,
    nombre: 'Técnico',
    apellido: 'Soporte',
    correo: 'tecnico@tecnoweb.org.bo',
    rol: ROLES[1],
    activo: true,
    fecha_creacion: '2026-11-01',
  },
  {
    id: 3,
    nombre: 'Técnico',
    apellido: 'Redes',
    correo: 'redes@tecnoweb.org.bo',
    rol: ROLES[1],
    activo: true,
    fecha_creacion: '2026-11-03',
  },
  {
    id: 4,
    nombre: 'Técnico',
    apellido: 'Moodle',
    correo: 'moodle@tecnoweb.org.bo',
    rol: ROLES[1],
    activo: false,
    fecha_creacion: '2026-11-05',
  },
  {
    id: 10,
    nombre: 'Técnico',
    apellido: 'Aulas',
    correo: 'aulas@tecnoweb.org.bo',
    rol: ROLES[1],
    activo: true,
    fecha_creacion: '2026-11-06',
  },
]
