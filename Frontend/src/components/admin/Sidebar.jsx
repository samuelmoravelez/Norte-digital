import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import Logo from '../Logo'

const items = [
  { to: '/admin', label: 'Resumen', end: true },
  { to: '/admin/usuarios', label: 'Usuarios', permiso: 'usuarios.ver' },
  { to: '/admin/roles', label: 'Roles', permiso: 'roles.ver' },
  { to: '/admin/permisos', label: 'Permisos', permiso: 'permisos.ver' },
  { to: '/admin/productos', label: 'Productos', permiso: 'productos.ver' },
  { to: '/admin/servicios', label: 'Servicios', permiso: 'servicios.ver' },
  { to: '/admin/clientes', label: 'Clientes', permiso: 'clientes.ver' },
]

export default function Sidebar({ open, onClose }) {
  const { hasPermission } = useAuth()
  const visible = items.filter((item) => !item.permiso || hasPermission(item.permiso))

  return (
    <>
      {open ? <button type="button" className="fixed inset-0 z-30 bg-ink/50 lg:hidden" aria-label="Cerrar menú" onClick={onClose} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="border-b border-white/10 px-5 py-5">
          <Logo light />
        </div>
        <nav className="grid flex-1 content-start gap-1 p-4" aria-label="Módulos administrativos">
          {visible.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `rounded-2xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-white text-ink' : 'text-sky-100 hover:bg-white/10'}`}
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/" onClick={onClose} className="mt-4 rounded-2xl px-4 py-3 text-sm font-semibold text-sky-100 hover:bg-white/10">
            Ver sitio web
          </NavLink>
        </nav>
      </aside>
    </>
  )
}
