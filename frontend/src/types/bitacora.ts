export type AccionBitacora = 'login'

export interface RegistroBitacora {
  bitacora_id: number
  usuario_ci: number
  usuario: string | null
  accion: AccionBitacora
  ip: string
  fecha_creacion: string | null
}
