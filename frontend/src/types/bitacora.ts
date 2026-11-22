export type AccionBitacora = 'login' | 'logout' | 'acceso' | 'accion'

export type ResultadoBitacora = 'exito' | 'fallo'

export interface RegistroBitacora {
  id: number
  usuario: string | null
  correo: string | null
  accion: AccionBitacora
  recurso: string
  ip: string
  resultado: ResultadoBitacora
  detalle: string
  fecha_creacion: string
}
