import { CircleHelp, Pencil } from 'lucide-react'
import type { Faq } from '@/types/catalogo'
import { formatearFecha } from '@/utils/fechas'
import { AccionesMenu } from '@/components/shared/AccionesMenu'
import { EstadoSwitch } from '@/components/shared/EstadoSwitch'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface TablaFaqProps {
  faqs: Faq[]
  onEditar: (faq: Faq) => void
  onAlternarEstado: (faq: Faq) => void
}

export function TablaFaq({ faqs, onEditar, onAlternarEstado }: TablaFaqProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Pregunta</TableHead>
          <TableHead>Respuesta</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Creada</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {faqs.map((faq) => (
          <TableRow key={faq.faq_id}>
            <TableCell className="max-w-72">
              <div className="flex items-center gap-3">
                <IconoRecurso icono={CircleHelp} />
                <span className="font-medium">{faq.pregunta}</span>
              </div>
            </TableCell>
            <TableCell className="max-w-md text-muted-foreground">
              <span className="line-clamp-2">{faq.respuesta}</span>
            </TableCell>
            <TableCell>
              <EstadoSwitch
                activo={faq.activo}
                descripcion={`la FAQ ${faq.pregunta}`}
                onCambiar={() => onAlternarEstado(faq)}
              />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatearFecha(faq.fecha_creacion)}
            </TableCell>
            <TableCell>
              <AccionesMenu etiqueta={`Acciones de ${faq.pregunta}`}>
                <DropdownMenuItem onClick={() => onEditar(faq)}>
                  <Pencil className="size-4" />
                  Editar
                </DropdownMenuItem>
              </AccionesMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
