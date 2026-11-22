import type { Categoria } from '@/types/catalogo'

export const CATEGORIAS: Categoria[] = [
  {
    id: 1,
    nombre: 'Acceso y contraseñas',
    descripcion: 'Inicio de sesión, cuentas bloqueadas y recuperación.',
    activo: true,
    fecha_creacion: '2026-11-01',
  },
  {
    id: 2,
    nombre: 'Moodle',
    descripcion: 'Cursos, tareas, cuestionarios y recursos del aula virtual.',
    activo: true,
    fecha_creacion: '2026-11-02',
  },
  {
    id: 3,
    nombre: 'Correo institucional',
    descripcion: 'Envío, recepción y configuración del correo.',
    activo: true,
    fecha_creacion: '2026-11-03',
  },
  {
    id: 4,
    nombre: 'Red y conectividad',
    descripcion: 'WiFi, VPN y problemas de conexión.',
    activo: true,
    fecha_creacion: '2026-11-04',
  },
  {
    id: 5,
    nombre: 'Equipos y software',
    descripcion: 'Hardware, instalación y aplicaciones.',
    activo: false,
    fecha_creacion: '2026-11-05',
  },
  {
    id: 6,
    nombre: 'Otros',
    descripcion: 'Solicitudes que no corresponden a otra categoría.',
    activo: true,
    fecha_creacion: '2026-11-06',
  },
]
