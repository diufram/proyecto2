const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]

function aFecha(valor: string | Date): Date {
  if (valor instanceof Date) {
    return valor
  }

  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor)
  if (soloFecha) {
    const [, anio, mes, dia] = soloFecha
    return new Date(Number(anio), Number(mes) - 1, Number(dia))
  }

  return new Date(valor)
}

export function formatearFecha(valor?: string | Date | null): string {
  if (valor === null || valor === undefined || valor === '') {
    return '—'
  }

  const fecha = aFecha(valor)
  if (Number.isNaN(fecha.getTime())) {
    return '—'
  }

  const dia = String(fecha.getDate()).padStart(2, '0')
  const mes = MESES[fecha.getMonth()] ?? ''
  return `${dia} ${mes} ${fecha.getFullYear()}`
}

export function formatearFechaHora(valor?: string | Date | null): string {
  if (valor === null || valor === undefined || valor === '') {
    return '—'
  }

  const fecha = aFecha(valor)
  if (Number.isNaN(fecha.getTime())) {
    return '—'
  }

  const horas = String(fecha.getHours()).padStart(2, '0')
  const minutos = String(fecha.getMinutes()).padStart(2, '0')
  return `${formatearFecha(fecha)} · ${horas}:${minutos}`
}
