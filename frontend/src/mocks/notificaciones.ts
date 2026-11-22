import type { Notificacion } from '@/types/notificacion'

export const NOTIFICACIONES: Notificacion[] = [
  {
    id: 1,
    ticket_id: 21,
    asunto: '[Ticket #21] Ticket recibido',
    cuerpo:
      'Tu ticket “No puedo entrar a Moodle” fue recibido y está en revisión.',
    fecha_creacion: '2026-11-21T08:10:00',
  },
  {
    id: 2,
    ticket_id: 21,
    asunto: '[Ticket #21] Ticket asignado',
    cuerpo:
      'Tu ticket fue asignado al técnico Técnico Soporte, quien atenderá tu caso.',
    fecha_creacion: '2026-11-21T09:00:00',
  },
  {
    id: 3,
    ticket_id: 20,
    asunto: '[Ticket #20] Nueva respuesta del soporte',
    cuerpo:
      'Puedes intentar de nuevo; estamos revisando el servidor de archivos.',
    fecha_creacion: '2026-11-20T11:15:00',
  },
  {
    id: 4,
    ticket_id: 19,
    asunto: '[Ticket #19] Ticket resuelto',
    cuerpo:
      'Tu ticket “Correo institucional sin espacio” fue marcado como resuelto.',
    fecha_creacion: '2026-11-19T15:00:00',
  },
  {
    id: 5,
    ticket_id: 18,
    asunto: '[Ticket #18] Ticket asignado',
    cuerpo:
      'Tu ticket fue asignado al técnico Técnico Redes, quien atenderá tu caso.',
    fecha_creacion: '2026-11-18T09:15:00',
  },
  {
    id: 6,
    ticket_id: 17,
    asunto: '[Ticket #17] Ticket resuelto',
    cuerpo: 'Tu ticket “Solicitud de nueva cuenta” fue marcado como resuelto.',
    fecha_creacion: '2026-11-17T16:00:00',
  },
]
