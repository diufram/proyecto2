import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Bell,
  BookOpen,
  Gauge,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  Settings,
  Tags,
  Ticket,
  Users,
  Wrench,
} from 'lucide-react'
import type { NombreRol } from '@/types/usuario'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  roles: NombreRol[]
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Panel',
    to: '/',
    icon: LayoutDashboard,
    roles: ['Director'],
  },
  {
    label: 'Solicitantes',
    to: '/usuarios/solicitantes',
    icon: Users,
    roles: ['Director'],
  },
  {
    label: 'Técnicos',
    to: '/usuarios/tecnicos',
    icon: Wrench,
    roles: ['Director'],
  },
  {
    label: 'Tickets',
    to: '/tickets',
    icon: Ticket,
    roles: ['Director', 'Técnico', 'Docente', 'Estudiante'],
  },
  {
    label: 'Conversaciones',
    to: '/conversaciones',
    icon: MessageSquare,
    roles: ['Director', 'Técnico'],
  },
  {
    label: 'FAQ',
    to: '/faq',
    icon: BookOpen,
    roles: ['Director'],
  },
  {
    label: 'Categorías',
    to: '/categorias',
    icon: Tags,
    roles: ['Director'],
  },
  {
    label: 'Notificaciones',
    to: '/notificaciones',
    icon: Bell,
    roles: ['Director'],
  },
  {
    label: 'Bitácora',
    to: '/bitacora',
    icon: ScrollText,
    roles: ['Director'],
  },
  {
    label: 'Indicadores',
    to: '/indicadores',
    icon: Gauge,
    roles: ['Director'],
  },
  {
    label: 'Reportes',
    to: '/reportes',
    icon: BarChart3,
    roles: ['Director'],
  },
]

export const CONFIG_ITEM: NavItem = {
  label: 'Configuración',
  to: '/configuracion',
  icon: Settings,
  roles: ['Director', 'Técnico', 'Docente', 'Estudiante'],
}

export const ROLES_TODOS: NombreRol[] = [
  'Director',
  'Técnico',
  'Docente',
  'Estudiante',
]

export const ROLES_SOLICITANTES: NombreRol[] = ['Docente', 'Estudiante']

export function navItemsFor(rol: NombreRol): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(rol))
}

export function inicioPara(rol: NombreRol): string {
  return rol === 'Director' ? '/' : '/tickets'
}
