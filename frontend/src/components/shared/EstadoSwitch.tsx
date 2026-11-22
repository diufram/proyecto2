import { Switch } from '@/components/ui/switch'

interface EstadoSwitchProps {
  activo: boolean
  onCambiar: () => void
  descripcion: string
}

export function EstadoSwitch({
  activo,
  onCambiar,
  descripcion,
}: EstadoSwitchProps) {
  const etiqueta = `${activo ? 'Desactivar' : 'Reactivar'} ${descripcion}`

  return (
    <Switch
      checked={activo}
      onCheckedChange={onCambiar}
      aria-label={etiqueta}
      title={etiqueta}
    />
  )
}
