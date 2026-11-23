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
  mensaje_id: number
  emisor: EmisorMensaje
  contenido: string
  fecha_creacion: string | null
  adjunto?: { nombre: string; url: string }
}

export interface PersonaTicket {
  ci: number
  nombre: string
  apellido: string
}

export interface SolicitanteTicket extends PersonaTicket {
  correo: string
}

export interface Ticket {
  ticket_id: number
  titulo: string
  descripcion: string
  estado: EstadoTicket
  categoria: string
  conversacion_id: number
  solicitante: SolicitanteTicket
  tecnico: PersonaTicket | null
  fecha_asignacion: string | null
  fecha_creacion: string | null
  fecha_resuelto: string | null
  mensajes: MensajeTicket[]
}
