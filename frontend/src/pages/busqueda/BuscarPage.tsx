import type { FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CircleHelp,
  Eye,
  Search,
  Ticket as TicketIcon,
} from 'lucide-react'
import { buscarGlobal } from '@/utils/busqueda'
import { useUsuarioActual } from '@/stores/authStore'
import { EmptyState } from '@/components/shared/EmptyState'
import { EstadoTicketBadge } from '@/components/shared/EstadoTicketBadge'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { PageHeader } from '@/components/shared/PageHeader'
import { TablaCard } from '@/components/shared/TablaCard'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function BuscarPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const usuario = useUsuarioActual()
  const consulta = params.get('q')?.trim() ?? ''
  const resultados = buscarGlobal(consulta, usuario)
  const total = resultados.tickets.length + resultados.faqs.length

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const datos = new FormData(evento.currentTarget)
    const texto = String(datos.get('q') ?? '').trim()

    if (texto.length < 3) {
      setParams({})
      return
    }

    setParams({ q: texto })
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <PageHeader
        titulo="Búsqueda"
        descripcion="Busca en tickets y preguntas frecuentes según tu rol."
      />

      <form onSubmit={enviar} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={consulta}
            name="q"
            defaultValue={consulta}
            className="pl-8"
            placeholder="Escribe al menos 3 caracteres…"
            aria-label="Buscar en tickets y FAQ"
          />
        </div>
        <Button type="submit">Buscar</Button>
      </form>

      {consulta.length < 3 ? (
        <EmptyState
          titulo="Escribe tu búsqueda"
          descripcion="Ingresa al menos 3 caracteres para buscar en tickets y FAQ."
        />
      ) : total === 0 ? (
        <EmptyState
          titulo="Sin resultados"
          descripcion={`No se encontraron coincidencias para “${consulta}”.`}
        />
      ) : (
        <>
          {resultados.tickets.length > 0 && (
            <TablaCard
              titulo="Tickets"
              descripcion={`${resultados.tickets.length} ${resultados.tickets.length === 1 ? 'resultado' : 'resultados'}`}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resultados.tickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="max-w-md">
                        <div className="flex items-center gap-3">
                          <IconoRecurso icono={TicketIcon} />
                          <div className="flex min-w-0 flex-col">
                            <span className="font-medium">
                              {ticket.asunto}
                            </span>
                            <span className="line-clamp-1 text-xs text-muted-foreground">
                              {ticket.descripcion}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{ticket.categoria}</TableCell>
                      <TableCell>
                        <EstadoTicketBadge estado={ticket.estado} />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Ver ticket ${ticket.id}`}
                          onClick={() => navigate(`/tickets/${ticket.id}`)}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TablaCard>
          )}

          {resultados.faqs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Preguntas frecuentes</CardTitle>
                <CardDescription>
                  {resultados.faqs.length}{' '}
                  {resultados.faqs.length === 1 ? 'resultado' : 'resultados'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {resultados.faqs.map((faq) => (
                  <div key={faq.id} className="flex gap-3">
                    <IconoRecurso icono={CircleHelp} />
                    <div>
                      <p className="font-medium">{faq.pregunta}</p>
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {faq.respuesta}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
