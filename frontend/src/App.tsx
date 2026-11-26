import { useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom'
import { ThemeApplier } from '@/components/shared/ThemeApplier'
import { SincronizarConfiguracion } from '@/components/shared/SincronizarConfiguracion'
import { RutaPorRol } from '@/components/shared/RutaPorRol'
import {
  ROLES_SOLICITANTES,
  ROLES_TODOS,
  inicioPara,
} from '@/config/navigation'
import { Toaster } from '@/components/ui/sonner'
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
import { SolicitantesPage } from '@/pages/usuarios/SolicitantesPage'
import { TecnicosPage } from '@/pages/usuarios/TecnicosPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { useSesionStore } from '@/stores/sesionStore'
import type { Usuario } from '@/types/usuario'

function TicketDetalleRoute() {
  const { ticket_id } = useParams()
  return <TicketDetallePage key={ticket_id} />
}

function RutaPrivada({ usuario }: { usuario: Usuario | null }) {
  const location = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location }} />
  }

  return <AppLayout usuario={usuario} />
}

function App() {
  const usuario = useSesionStore((state) => state.usuario)
  const descartarSesion = useSesionStore((state) => state.descartarSesion)

  useEffect(() => {
    const alExpirar = () => descartarSesion()
    window.addEventListener('sesion-expirada', alExpirar)

    return () => window.removeEventListener('sesion-expirada', alExpirar)
  }, [descartarSesion])

  return (
    <>
      <ThemeApplier />
      <SincronizarConfiguracion />
      <Toaster position="top-right" />
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route
            element={
              usuario ? (
                <Navigate to={inicioPara(usuario.rol.nombre)} replace />
              ) : (
                <AuthLayout />
              )
            }
          >
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegistroPage />} />
          </Route>

          <Route element={<RutaPrivada usuario={usuario} />}>
            <Route element={<RutaPorRol roles={['Director']} />}>
              <Route index element={<DashboardPage />} />
              <Route
                path="/usuarios"
                element={<Navigate to="/usuarios/solicitantes" replace />}
              />
              <Route
                path="/usuarios/solicitantes"
                element={<SolicitantesPage />}
              />
              <Route path="/usuarios/tecnicos" element={<TecnicosPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/categorias" element={<CategoriasPage />} />
              <Route
                path="/notificaciones"
                element={<NotificacionesPage />}
              />
              <Route path="/bitacora" element={<BitacoraPage />} />
              <Route path="/indicadores" element={<IndicadoresPage />} />
              <Route path="/reportes" element={<ReportesPage />} />
            </Route>

            <Route element={<RutaPorRol roles={ROLES_SOLICITANTES} />}>
              <Route path="/tickets/nuevo" element={<NuevoTicketPage />} />
            </Route>

            <Route element={<RutaPorRol roles={ROLES_TODOS} />}>
              <Route path="/tickets" element={<TicketsPage />} />
              <Route
                path="/tickets/:ticket_id"
                element={<TicketDetalleRoute />}
              />
              <Route path="/buscar" element={<BuscarPage />} />
              <Route path="/configuracion" element={<SettingsPage />} />
            </Route>

            <Route element={<RutaPorRol roles={['Director', 'Técnico']} />}>
              <Route path="/conversaciones" element={<ConversacionesPage />} />
              <Route
                path="/conversaciones/:conversacion_id"
                element={<ConversacionDetallePage />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={
              <Navigate
                to={usuario ? inicioPara(usuario.rol.nombre) : '/login'}
                replace
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
