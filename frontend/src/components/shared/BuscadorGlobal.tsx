import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircleHelp, Search, Ticket as TicketIcon } from 'lucide-react'
import { buscarGlobal } from '@/utils/busqueda'
import type { Usuario } from '@/types/usuario'
import { Input } from '@/components/ui/input'

interface BuscadorGlobalProps {
  usuario: Usuario
}

export function BuscadorGlobal({ usuario }: BuscadorGlobalProps) {
  const navigate = useNavigate()
  const [consulta, setConsulta] = useState('')
  const [abierto, setAbierto] = useState(false)
  const resultados = useMemo(
    () => buscarGlobal(consulta, usuario),
    [consulta, usuario],
  )
  const hayConsulta = consulta.trim().length >= 3
  const total = resultados.tickets.length + resultados.faqs.length

  const irAResultados = () => {
    if (!hayConsulta) {
      return
    }

    navigate(`/buscar?q=${encodeURIComponent(consulta.trim())}`)
    setAbierto(false)
  }

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    irAResultados()
  }

  const cerrar = () => setAbierto(false)

  const limpiar = () => {
    setAbierto(false)
    setConsulta('')
  }

  return (
    <div className="relative w-full max-w-md">
      <form onSubmit={enviar}>
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-8"
          value={consulta}
          placeholder="Buscar tickets o FAQ…"
          aria-label="Búsqueda global"
          onChange={(evento) => {
            setConsulta(evento.target.value)
            setAbierto(true)
          }}
          onFocus={() => setAbierto(true)}
          onBlur={() => setTimeout(cerrar, 150)}
          onKeyDown={(evento) => {
            if (evento.key === 'Escape') {
              cerrar()
            }
          }}
        />
      </form>

      {abierto && hayConsulta && (
        <div className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md">
          {total === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">
              Sin resultados.
            </p>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto py-1">
                {resultados.tickets.slice(0, 4).map((ticket) => (
                  <Link
                    key={`ticket-${ticket.id}`}
                    to={`/tickets/${ticket.id}`}
                    onMouseDown={(evento) => evento.preventDefault()}
                    onClick={limpiar}
                    className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-muted"
                  >
                    <TicketIcon className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {ticket.asunto}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        Ticket · {ticket.categoria}
                      </span>
                    </span>
                  </Link>
                ))}

                {resultados.faqs.slice(0, 4).map((faq) => (
                  <button
                    key={`faq-${faq.id}`}
                    type="button"
                    onMouseDown={(evento) => evento.preventDefault()}
                    onClick={() => {
                      navigate(
                        `/buscar?q=${encodeURIComponent(faq.pregunta)}`,
                      )
                      limpiar()
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted"
                  >
                    <CircleHelp className="size-4 shrink-0 text-muted-foreground" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {faq.pregunta}
                      </span>
                      <span className="text-xs text-muted-foreground">FAQ</span>
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onMouseDown={(evento) => evento.preventDefault()}
                onClick={irAResultados}
                className="w-full border-t px-3 py-2 text-left text-sm font-medium text-primary hover:bg-muted"
              >
                Ver todos los resultados ({total})
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
