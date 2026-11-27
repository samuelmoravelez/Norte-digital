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

const ESTADO_BADGE = {
  pendiente: 'bg-amber-100 text-amber-700',
  en_proceso: 'bg-blue-100 text-blue-700',
  completada: 'bg-emerald-100 text-emerald-700',
  cancelada: 'bg-rose-100 text-rose-700',
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
  const { user, hasPermission } = useAuth()
  const [summary, setSummary] = useState(null)
  const [solicitudes, setSolicitudes] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/panel/resumen')
      .then(({ data }) => setSummary(data))
      .catch(() => setError('No fue posible cargar el resumen.'))
    api.get('/api/solicitudes')
      .then(({ data }) => setSolicitudes(data))
      .catch(() => {/* no critico */})
  }, [])

  return (
    <section>
      <h1 className="font-display text-3xl font-extrabold">Hola, {user?.nombre}</h1>
      <p className="mt-1 text-muted">Estas son las áreas habilitadas para el rol {user?.rol}.</p>
      {error ? <p className="mt-4 text-rose-600">{error}</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.filter((card) => hasPermission(card.permiso)).map((card) => (
          <Link key={card.key} to={card.to} className="rounded-3xl bg-white p-5 shadow-sm transition hover:shadow-md">
            <p className="text-sm font-semibold text-muted">{card.label}</p>
            <p className="mt-2 font-display text-4xl font-extrabold">{summary?.[card.key]?.total ?? '—'}</p>
            <p className="mt-1 text-sm text-emerald-700">{summary?.[card.key]?.activos ?? 0} activos</p>
          </Link>
        ))}
      </div>

      {/* ── Solicitudes de servicio ── */}
      <div className="mt-10">
        <h2 className="font-display text-2xl font-bold">Solicitudes de servicio</h2>
        <p className="mt-1 text-sm text-muted">
          Últimas solicitudes recibidas desde el catálogo público.
        </p>
        {solicitudes.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No hay solicitudes registradas aún.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-3xl bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-muted">
                  <th className="px-5 py-4 font-semibold">#</th>
                  <th className="px-5 py-4 font-semibold">Servicio</th>
                  <th className="px-5 py-4 font-semibold">Contacto</th>
                  <th className="px-5 py-4 font-semibold">Correo</th>
                  <th className="px-5 py-4 font-semibold">Estado</th>
                  <th className="px-5 py-4 font-semibold">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.map((s) => (
                  <tr key={s.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3 font-mono text-xs text-muted">{s.id}</td>
                    <td className="px-5 py-3 font-semibold">{s.servicio_nombre ?? `#${s.servicio_id}`}</td>
                    <td className="px-5 py-3">{s.nombre_contacto}</td>
                    <td className="px-5 py-3 text-muted">{s.correo_contacto}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${ESTADO_BADGE[s.estado] ?? 'bg-slate-100 text-slate-600'}`}>
                        {s.estado.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted">{formatDate(s.creado_en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
