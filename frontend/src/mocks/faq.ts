import type { Faq } from '@/types/catalogo'

export const FAQS: Faq[] = [
  {
    id: 1,
    pregunta: '¿Cómo restablezco mi contraseña?',
    respuesta:
      'Usa la opción “Olvidé mi contraseña” en la pantalla de acceso y sigue el enlace enviado a tu correo institucional.',
    activo: true,
    fecha_creacion: '2026-11-01',
  },
  {
    id: 2,
    pregunta: '¿Cómo accedo a Moodle?',
    respuesta:
      'Ingresa a la plataforma con tu correo institucional y la misma contraseña de tu cuenta.',
    activo: true,
    fecha_creacion: '2026-11-02',
  },
  {
    id: 3,
    pregunta: 'No puedo enviar correos',
    respuesta:
      'Verifica tu conexión, la cuota de almacenamiento y que la dirección del destinatario sea correcta.',
    activo: true,
    fecha_creacion: '2026-11-03',
  },
  {
    id: 4,
    pregunta: '¿Cómo solicito soporte técnico?',
    respuesta:
      'Abre un ticket desde el sistema indicando categoría, asunto y una descripción del problema.',
    activo: true,
    fecha_creacion: '2026-11-04',
  },
  {
    id: 5,
    pregunta: '¿Qué hago si mi cuenta está bloqueada?',
    respuesta:
      'Espera unos minutos o solicita el desbloqueo a soporte indicando tu correo institucional.',
    activo: false,
    fecha_creacion: '2026-11-05',
  },
  {
    id: 6,
    pregunta: '¿Cuál es el horario de atención?',
    respuesta: 'La mesa de ayuda atiende de lunes a viernes de 08:00 a 18:00.',
    activo: true,
    fecha_creacion: '2026-11-06',
  },
]
