import { Eye, Pencil, UserRound } from 'lucide-react'
import type { Solicitante } from '@/types/usuario'
import { formatearFecha } from '@/utils/fechas'
import { AccionesMenu } from '@/components/shared/AccionesMenu'
import { EstadoSwitch } from '@/components/shared/EstadoSwitch'
import { IconoRecurso } from '@/components/shared/IconoRecurso'
import { RolBadge } from '@/components/shared/RolBadge'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface TablaSolicitantesProps {
  usuarios: Solicitante[]
  onVer: (usuario: Solicitante) => void
  onEditar: (usuario: Solicitante) => void
  onAlternarEstado: (usuario: Solicitante) => void
}

export function TablaSolicitantes({
  usuarios,
  onVer,
  onEditar,
  onAlternarEstado,
}: TablaSolicitantesProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Usuario</TableHead>
          <TableHead>Rol</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Registrado</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {usuarios.map((usuario) => (
          <TableRow key={usuario.ci}>
            <TableCell>
              <div className="flex items-center gap-3">
                <IconoRecurso icono={UserRound} />
                <div className="flex flex-col">
                  <span className="text-sm font-medium">
                    {usuario.nombre} {usuario.apellido}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {usuario.correo} · CI {usuario.ci}
                  </span>
                </div>
              </div>
            </TableCell>
            <TableCell>
              <RolBadge rol={usuario.rol.nombre} />
            </TableCell>
            <TableCell>
              <EstadoSwitch
                activo={usuario.activo}
                descripcion={`a ${usuario.nombre} ${usuario.apellido}`}
                onCambiar={() => onAlternarEstado(usuario)}
              />
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatearFecha(usuario.fecha_creacion)}
            </TableCell>
            <TableCell>
              <AccionesMenu
                etiqueta={`Acciones de ${usuario.nombre} ${usuario.apellido}`}
              >
                <DropdownMenuItem onClick={() => onVer(usuario)}>
                  <Eye className="size-4" />
                  Ver detalle
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEditar(usuario)}>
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
