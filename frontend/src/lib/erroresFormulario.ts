import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { erroresDeCampo } from '@/utils/errores'

export function aplicarErroresDeCampo<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  campos: readonly Path<T>[],
): boolean {
  let aplicado = false

  for (const [campo, mensaje] of Object.entries(erroresDeCampo(error))) {
    if (campos.includes(campo as Path<T>)) {
      setError(campo as Path<T>, { type: 'server', message: mensaje })
      aplicado = true
    }
  }

  return aplicado
}
