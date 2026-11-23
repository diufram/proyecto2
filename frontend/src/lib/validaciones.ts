import { z } from 'zod'

export const mensajes = {
  requerido: 'Es requerido.',
  letras: 'Solo letras.',
  numeros: 'Solo números.',
  sinEspacios: 'Sin espacios.',
  correo: 'Correo no válido.',
  seleccion: 'Selecciona una opción.',
  iguales: 'Las contraseñas no coinciden.',
  minimo: (minimo: number) => `Mínimo ${minimo} caracteres.`,
  maximo: (maximo: number) => `Máximo ${maximo} caracteres.`,
} as const

interface OpcionesTexto {
  min?: number
  max?: number
  requerido?: boolean
  letras?: boolean
  numeros?: boolean
  sinEspacios?: boolean
}

/**
 * Regla base para campos de texto.
 * Ejemplos: texto({ min: 2, max: 50, letras: true })
 *           texto({ requerido: false, max: 200 })
 */
export function texto(opciones: OpcionesTexto = {}) {
  const {
    min,
    max,
    requerido = true,
    letras = false,
    numeros = false,
    sinEspacios = false,
  } = opciones

  let esquema = z.string().trim()

  if (requerido) {
    esquema = esquema.min(1, mensajes.requerido)
  }

  if (min && min > 1) {
    esquema = esquema.min(min, mensajes.minimo(min))
  }

  if (max) {
    esquema = esquema.max(max, mensajes.maximo(max))
  }

  if (letras) {
    esquema = esquema.regex(
      /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/,
      mensajes.letras,
    )
  }

  if (numeros) {
    esquema = esquema.regex(/^\d+$/, mensajes.numeros)
  }

  if (sinEspacios) {
    esquema = esquema.refine(
      (valor) => !/\s/.test(valor),
      mensajes.sinEspacios,
    )
  }

  return esquema
}

export const campoRequerido = texto({ min: 1 })

export const campoCi = z
  .string()
  .trim()
  .min(1, mensajes.requerido)
  .regex(/^\d{1,9}$/, 'Hasta 9 dígitos.')

export const campoNombre = texto({ min: 2, max: 50, letras: true })

export const campoApellido = texto({ min: 2, max: 50, letras: true })

export const campoCorreo = z
  .string()
  .trim()
  .min(1, mensajes.requerido)
  .email(mensajes.correo)
  .max(100, mensajes.maximo(100))

export const campoContrasenia = z
  .string()
  .min(1, mensajes.requerido)
  .min(8, mensajes.minimo(8))
  .max(72, mensajes.maximo(72))

export const campoNumeros = texto({ numeros: true })

export const campoSinEspacios = texto({ sinEspacios: true })
