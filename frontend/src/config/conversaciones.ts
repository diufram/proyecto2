import type { EstadoConversacion } from '@/types/conversacion'

export const ESTADOS_CONVERSACION: Record<
  EstadoConversacion,
  { etiqueta: string; variante: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
  abierta: { etiqueta: 'Abierta', variante: 'secondary' },
  resuelta: { etiqueta: 'Resuelta', variante: 'default' },
  escalada: { etiqueta: 'Escalada', variante: 'outline' },
}
