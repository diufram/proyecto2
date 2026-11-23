import { Pencil, Tags } from 'lucide-react'
import type { Categoria } from '@/types/catalogo'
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

interface TablaCategoriasProps {
  categorias: Categoria[]
  onEditar: (categoria: Categoria) => void
  onAlternarEstado: (categoria: Categoria) => void
}

export function TablaCategorias({
  categorias,
  onEditar,
  onAlternarEstado,
}: TablaCategoriasProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Descripción</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Creada</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {categorias.map((categoria) => (
          <TableRow key={categoria.categoria_id}>
            <TableCell>
              <div className="flex items-center gap-3">
                <IconoRecurso icono={Tags} />
                <span className="font-medium">{categoria.nombre}</span>
              </div>
            </TableCell>
            <TableCell className="max-w-md text-muted-foreground">
              <span className="line-clamp-2">{categoria.descripcion}</span>
            </TableCell>
            <TableCell>
              <EstadoSwitch
                activo={categoria.activo}
                descripcion={`la categoría ${categoria.nombre}`}
                onCambiar={() => onAlternarEstado(categoria)}
              />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatearFecha(categoria.fecha_creacion)}
            </TableCell>
            <TableCell>
              <AccionesMenu etiqueta={`Acciones de ${categoria.nombre}`}>
                <DropdownMenuItem onClick={() => onEditar(categoria)}>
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
