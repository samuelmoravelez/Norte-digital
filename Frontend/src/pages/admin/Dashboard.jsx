import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../utils/api'

const cards = [
  { key: 'usuarios', label: 'Usuarios', to: '/admin/usuarios', permiso: 'usuarios.ver' },
  { key: 'roles', label: 'Roles', to: '/admin/roles', permiso: 'roles.ver' },
  { key: 'permisos', label: 'Permisos', to: '/admin/permisos', permiso: 'permisos.ver' },
  { key: 'productos', label: 'Productos', to: '/admin/productos', permiso: 'productos.ver' },
  { key: 'servicios', label: 'Servicios', to: '/admin/servicios', permiso: 'servicios.ver' },
  { key: 'clientes', label: 'Clientes', to: '/admin/clientes', permiso: 'clientes.ver' },
]

export default function Dashboard() {
  const { user, hasPermission } = useAuth()
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/panel/resumen')
      .then(({ data }) => setSummary(data))
      .catch(() => setError('No fue posible cargar el resumen.'))
  }, [])

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">Hola, {user?.nombre}</h1>
      <p className="mt-1 text-muted">Estas son las áreas habilitadas para el rol {user?.rol}.</p>
      {error ? <p className="mt-4 text-rose-600">{error}</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.filter((card) => hasPermission(card.permiso)).map((card) => (
          <Link key={card.key} to={card.to} className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-muted">{card.label}</p>
            <p className="mt-2 font-display text-4xl font-extrabold">{summary?.[card.key]?.total ?? '—'}</p>
            <p className="mt-1 text-sm text-emerald-700">{summary?.[card.key]?.activos ?? 0} activos</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
