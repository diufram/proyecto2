import type { Conversacion } from '@/types/conversacion'

export const CONVERSACIONES: Conversacion[] = [
  {
    id: 12,
    estado: 'escalada',
    faq: { id: 2, pregunta: '¿Cómo accedo a Moodle?' },
    ticket_id: 21,
    fecha_creacion: '2026-11-21T08:10:00',
    mensajes: [
      {
        id: 101,
        emisor: 'visitante',
        contenido: 'No puedo entrar a Moodle',
        fecha_creacion: '2026-11-21T08:10:00',
      },
      {
        id: 102,
        emisor: 'bot',
        contenido:
          'Ingresa con tu correo institucional y la misma contraseña de tu cuenta.',
        fecha_creacion: '2026-11-21T08:10:05',
      },
      {
        id: 103,
        emisor: 'visitante',
        contenido: 'Me sigue rechazando la contraseña.',
        fecha_creacion: '2026-11-21T08:12:00',
      },
    ],
  },
  {
    id: 11,
    estado: 'escalada',
    faq: null,
    ticket_id: 20,
    fecha_creacion: '2026-11-20T10:00:00',
    mensajes: [
      {
        id: 104,
        emisor: 'visitante',
        contenido: 'Error al subir una tarea',
        fecha_creacion: '2026-11-20T10:00:00',
      },
      {
        id: 105,
        emisor: 'bot',
        contenido:
          'Verifica el tamaño y el formato del archivo permitido por el curso.',
        fecha_creacion: '2026-11-20T10:00:04',
      },
    ],
  },
  {
    id: 10,
    estado: 'resuelta',
    faq: { id: 1, pregunta: '¿Cómo restablezco mi contraseña?' },
    ticket_id: null,
    fecha_creacion: '2026-11-19T12:00:00',
    mensajes: [
      {
        id: 106,
        emisor: 'visitante',
        contenido: 'Olvidé mi contraseña',
        fecha_creacion: '2026-11-19T12:00:00',
      },
      {
        id: 107,
        emisor: 'bot',
        contenido:
          'Usa la opción “Olvidé mi contraseña” y sigue el enlace enviado a tu correo.',
        fecha_creacion: '2026-11-19T12:00:03',
      },
      {
        id: 108,
        emisor: 'visitante',
        contenido: 'Gracias, ya pude.',
        fecha_creacion: '2026-11-19T12:03:00',
      },
    ],
  },
  {
    id: 9,
    estado: 'escalada',
    faq: { id: 2, pregunta: '¿Cómo accedo a Moodle?' },
    ticket_id: 18,
    fecha_creacion: '2026-11-18T09:00:00',
    mensajes: [
      {
        id: 109,
        emisor: 'visitante',
        contenido: 'La WiFi del laboratorio 3 está muy lenta.',
        fecha_creacion: '2026-11-18T09:00:00',
      },
      {
        id: 110,
        emisor: 'bot',
        contenido:
          'Puedes reiniciar la conexión. Si el problema continúa, abre un ticket.',
        fecha_creacion: '2026-11-18T09:00:03',
      },
    ],
  },
  {
    id: 8,
    estado: 'abierta',
    faq: null,
    ticket_id: null,
    fecha_creacion: '2026-11-18T15:00:00',
    mensajes: [
      {
        id: 111,
        emisor: 'visitante',
        contenido: 'Hola, tengo una consulta.',
        fecha_creacion: '2026-11-18T15:00:00',
      },
      {
        id: 112,
        emisor: 'bot',
        contenido: '¡Hola! Cuéntame qué necesitas.',
        fecha_creacion: '2026-11-18T15:00:02',
      },
    ],
  },
  {
    id: 13,
    estado: 'abierta',
    faq: null,
    ticket_id: null,
    fecha_creacion: '2026-11-21T13:00:00',
    mensajes: [
      {
        id: 113,
        emisor: 'visitante',
        contenido: 'Necesito ayuda con mi cuenta.',
        fecha_creacion: '2026-11-21T13:00:00',
      },
      {
        id: 114,
        emisor: 'bot',
        contenido: 'Puedo ayudarte. Cuéntame qué ocurre.',
        fecha_creacion: '2026-11-21T13:00:03',
      },
    ],
  },
]
