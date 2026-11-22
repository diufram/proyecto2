import { useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { ThemeApplier } from '@/components/shared/ThemeApplier'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegistroPage } from '@/pages/auth/RegistroPage'
import { BitacoraPage } from '@/pages/bitacora/BitacoraPage'
import { BuscarPage } from '@/pages/busqueda/BuscarPage'
import { CategoriasPage } from '@/pages/categorias/CategoriasPage'
import { ConversacionDetallePage } from '@/pages/conversaciones/ConversacionDetallePage'
import { ConversacionesPage } from '@/pages/conversaciones/ConversacionesPage'
import { FaqPage } from '@/pages/faq/FaqPage'
import { IndicadoresPage } from '@/pages/indicadores/IndicadoresPage'
import { NotificacionesPage } from '@/pages/notificaciones/NotificacionesPage'
import { ReportesPage } from '@/pages/reportes/ReportesPage'
import { NuevoTicketPage } from '@/pages/tickets/NuevoTicketPage'
import { TicketDetallePage } from '@/pages/tickets/TicketDetallePage'
import { TicketsPage } from '@/pages/tickets/TicketsPage'
import { UsuariosPage } from '@/pages/usuarios/UsuariosPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useAuthStore } from '@/stores/authStore'
import type { Usuario } from '@/types/usuario'

function TicketDetalleRoute() {
  const { id } = useParams()
  return <TicketDetallePage key={id} />
}

function RutaPrivada({ usuario }: { usuario: Usuario | null }) {
  const location = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location }} />
  }

  return <AppLayout usuario={usuario} />
}

function PantallaCarga() {
  return (
    <div className="flex h-svh items-center justify-center bg-muted/40">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  )
}

function App() {
  const usuario = useAuthStore((state) => state.usuario)
  const cargando = useAuthStore((state) => state.cargando)
  const cargarSesion = useAuthStore((state) => state.cargarSesion)

  useEffect(() => {
    void cargarSesion()
  }, [cargarSesion])

  if (cargando) {
    return (
      <>
        <ThemeApplier />
        <PantallaCarga />
      </>
    )
  }

  return (
    <>
      <ThemeApplier />
      <BrowserRouter>
        <Routes>
          <Route
            element={
              usuario ? <Navigate to="/" replace /> : <AuthLayout />
            }
          >
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegistroPage />} />
          </Route>

          <Route element={<RutaPrivada usuario={usuario} />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="/usuarios"
              element={<Navigate to="/usuarios/solicitantes" replace />}
            />
            <Route
              path="/usuarios/solicitantes"
              element={<UsuariosPage key="solicitantes" tipo="solicitantes" />}
            />
            <Route
              path="/usuarios/tecnicos"
              element={<UsuariosPage key="tecnicos" tipo="tecnicos" />}
            />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/tickets/nuevo" element={<NuevoTicketPage />} />
            <Route path="/tickets/:id" element={<TicketDetalleRoute />} />
            <Route path="/conversaciones" element={<ConversacionesPage />} />
            <Route
              path="/conversaciones/:id"
              element={<ConversacionDetallePage />}
            />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/categorias" element={<CategoriasPage />} />
            <Route
              path="/notificaciones"
              element={<NotificacionesPage />}
            />
            <Route path="/bitacora" element={<BitacoraPage />} />
            <Route path="/buscar" element={<BuscarPage />} />
            <Route path="/indicadores" element={<IndicadoresPage />} />
            <Route path="/reportes" element={<ReportesPage />} />
            <Route path="/configuracion" element={<SettingsPage />} />
          </Route>

          <Route
            path="*"
            element={<Navigate to={usuario ? '/' : '/login'} replace />}
          />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
