import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'

export default function AdminNavbar({ onMenu }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
      <button type="button" className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold lg:hidden" onClick={onMenu}>
        Menú
      </button>
      <p className="hidden text-sm text-muted lg:block">Panel administrativo de Norte Digital</p>
      <div className="ml-auto flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-bold">{user?.nombre} {user?.apellido}</p>
          <p className="text-xs text-muted">{user?.rol}</p>
        </div>
        <button
          type="button"
          className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
          onClick={() => {
            logout()
            navigate('/')
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  )
}
