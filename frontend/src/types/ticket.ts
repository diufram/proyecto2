export type EstadoTicket =
  | 'nuevo'
  | 'asignado'
  | 'pendiente'
  | 'en_proceso'
  | 'resuelto'
  | 'cerrado'

export type EmisorMensaje =
  | 'visitante'
  | 'bot'
  | 'docente'
  | 'estudiante'
  | 'tecnico'

export interface MensajeTicket {
  id: number
  emisor: EmisorMensaje
  contenido: string
  fecha_creacion: string
  adjunto?: string
}

export interface PersonaTicket {
  id: number
  nombre: string
  apellido: string
}

export interface SolicitanteTicket extends PersonaTicket {
  correo: string
}

export interface Ticket {
  id: number
  asunto: string
  descripcion: string
  estado: EstadoTicket
  categoria: string
  conversacion_id: number
  solicitante: SolicitanteTicket
  tecnico: PersonaTicket | null
  fecha_creacion: string
  fecha_resuelto: string | null
  mensajes: MensajeTicket[]
}
