import { z } from 'zod'
import {
  campoApellido,
  campoCi,
  campoContrasenia,
  campoCorreo,
  campoNombre,
  campoRequerido,
  mensajes,
  texto,
} from './validaciones'

export const esquemaLogin = z.object({
  correo: campoCorreo,
  contrasenia: campoContrasenia,
})

export const esquemaRegistro = z
  .object({
    ci: campoCi,
    nombre: campoNombre,
    apellido: campoApellido,
    correo: campoCorreo,
    rol: z.enum(['Docente', 'Estudiante'], {
      message: mensajes.seleccion,
    }),
    contrasenia: campoContrasenia,
    confirmacion: campoRequerido,
  })
  .refine((datos) => datos.contrasenia === datos.confirmacion, {
    path: ['confirmacion'],
    message: mensajes.iguales,
  })

export const esquemaTecnico = z
  .object({
    ci: campoCi,
    nombre: campoNombre,
    apellido: campoApellido,
    correo: campoCorreo,
    contrasenia: campoContrasenia,
    confirmacion: campoRequerido,
  })
  .refine((datos) => datos.contrasenia === datos.confirmacion, {
    path: ['confirmacion'],
    message: mensajes.iguales,
  })

export const esquemaEditarUsuario = z.object({
  nombre: campoNombre,
  apellido: campoApellido,
  correo: campoCorreo,
  rol_id: campoRequerido,
})

export const esquemaFaq = z.object({
  pregunta: texto({ min: 5, max: 200 }),
  respuesta: texto({ min: 10, max: 1000 }),
})

export const esquemaCategoria = z.object({
  nombre: texto({ min: 3, max: 60 }),
  descripcion: texto({ requerido: false, max: 200 }),
})

export const esquemaTicket = z.object({
  categoria_id: campoRequerido,
  titulo: texto({ min: 5, max: 150 }),
  descripcion: texto({ min: 10, max: 2000 }),
})

export const esquemaRespuesta = z.object({
  contenido: texto({ requerido: false, max: 1000 }),
})

export type FormularioLogin = z.infer<typeof esquemaLogin>
export type FormularioRegistro = z.infer<typeof esquemaRegistro>
export type FormularioTecnico = z.infer<typeof esquemaTecnico>
export type FormularioEditarUsuario = z.infer<typeof esquemaEditarUsuario>
export type FormularioFaq = z.infer<typeof esquemaFaq>
export type FormularioCategoria = z.infer<typeof esquemaCategoria>
export type FormularioTicket = z.infer<typeof esquemaTicket>
export type FormularioRespuesta = z.infer<typeof esquemaRespuesta>
