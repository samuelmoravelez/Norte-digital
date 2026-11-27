import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './components/auth/Login'
import RecoverPassword from './components/auth/RecoverPassword'
import ResetPassword from './components/auth/ResetPassword'
import { useAuth } from './context/auth-context'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'
import AccesoDenegado from './pages/AccesoDenegado'
import Contacto from './pages/Contacto/Contacto'
import Cuenta from './pages/Cuenta/Cuenta'
import Index from './pages/Index/Index'
import Nosotros from './pages/Nosotros/Nosotros'
import Servicios from './pages/Servicios/Servicios'
import Dashboard from './pages/admin/Dashboard'
import ModulePage from './pages/admin/ModulePage'

function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  if (loading) {
    return <div className="grid min-h-svh place-items-center text-muted">Cargando sesión...</div>
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.rol)) return <Navigate to="/acceso-denegado" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Index />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar" element={<RecoverPassword />} />
        <Route path="/restablecer" element={<ResetPassword />} />
        <Route
          path="/cuenta"
          element={(
            <ProtectedRoute roles={['Cliente', 'Administrador', 'Empleado']}>
              <Cuenta />
            </ProtectedRoute>
          )}
        />
        <Route path="/acceso-denegado" element={<AccesoDenegado />} />
      </Route>
      <Route
        path="/admin"
        element={(
          <ProtectedRoute roles={['Administrador', 'Empleado']}>
            <AdminLayout />
          </ProtectedRoute>
        )}
      >
        <Route index element={<Dashboard />} />
        <Route path=":module" element={<ModulePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
