import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import Logo from '../Logo'

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/nosotros', label: 'Quiénes somos' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/contacto', label: 'Contacto' },
]

function linkClass({ isActive }) {
  return `rounded-full px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-accent text-white' : 'text-ink hover:bg-mist'
  }`
}

export default function Header() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const panelPath = user?.rol === 'Cliente' ? '/cuenta' : '/admin'

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <NavLink to="/" end aria-label="Ir al inicio" onClick={() => setOpen(false)}>
          <Logo />
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to={panelPath} className={linkClass}>
                {user.rol === 'Cliente' ? 'Mi cuenta' : 'Panel'}
              </NavLink>
              <button
                type="button"
                onClick={logout}
                className="rounded-full px-3 py-2 text-sm font-semibold text-ink hover:bg-mist"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Iniciar sesión
            </NavLink>
          )}
        </nav>

        <button
          type="button"
          className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold md:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Cerrar' : 'Menú'}
        </button>
      </div>

      {open ? (
        <nav id="menu-movil" className="grid gap-2 border-t border-mist px-4 py-4 md:hidden" aria-label="Navegación móvil">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <NavLink to={panelPath} className={linkClass} onClick={() => setOpen(false)}>
                {user.rol === 'Cliente' ? 'Mi cuenta' : 'Panel'}
              </NavLink>
              <button type="button" onClick={logout} className="rounded-full px-3 py-2 text-left text-sm font-semibold">
                Cerrar sesión
              </button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass} onClick={() => setOpen(false)}>
              Iniciar sesión
            </NavLink>
          )}
        </nav>
      ) : null}
    </header>
  )
}
