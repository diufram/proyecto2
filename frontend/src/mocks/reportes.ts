import type {
  Indicador,
  ReporteBot,
  ReporteTickets,
} from '@/types/reporte'

export const PERIODO = {
  desde: '2026-10-22',
  hasta: '2026-11-21',
}

export const FRT: Indicador = {
  promedio_horas: 3.75,
  tickets_medidos: 12,
  tickets_total: 14,
  tickets_excluidos: 2,
}

export const MTTR: Indicador = {
  promedio_horas: 26.5,
  tickets_medidos: 10,
  tickets_total: 14,
  tickets_excluidos: 4,
}

export const REPORTE_TICKETS: ReporteTickets = {
  periodo: PERIODO,
  total: 42,
  por_estado: {
    nuevo: 5,
    asignado: 8,
    pendiente: 6,
    en_proceso: 7,
    resuelto: 10,
    cerrado: 6,
  },
  por_categoria: [
    { categoria: 'Acceso y contraseñas', total: 14 },
    { categoria: 'Moodle', total: 11 },
    { categoria: 'Correo institucional', total: 7 },
    { categoria: 'Red y conectividad', total: 6 },
    { categoria: 'Otros', total: 4 },
  ],
  por_tecnico: [
    { tecnico: 'Técnico Soporte', total: 18 },
    { tecnico: 'Técnico Redes', total: 14 },
    { tecnico: 'Técnico Aulas', total: 10 },
  ],
}

export const REPORTE_BOT: ReporteBot = {
  periodo: PERIODO,
  total: 60,
  resueltas: 35,
  escaladas: 20,
  abiertas: 5,
  faq_mas_usadas: [
    { faq: '¿Cómo accedo a Moodle?', total: 12 },
    { faq: '¿Cómo restablezco mi contraseña?', total: 9 },
    { faq: 'No puedo enviar correos', total: 7 },
    { faq: '¿Cuál es el horario de atención?', total: 5 },
  ],
}
