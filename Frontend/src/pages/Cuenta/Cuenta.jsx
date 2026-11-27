import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../utils/api'

const ESTADO_BADGE = {
  pendiente: 'bg-amber-100 text-amber-700',
  en_proceso: 'bg-blue-100 text-blue-700',
  completada: 'bg-emerald-100 text-emerald-700',
  cancelada: 'bg-rose-100 text-rose-700',
}

function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Cuenta() {
  const { user, logout } = useAuth()
  const [solicitudes, setSolicitudes] = useState([])
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/api/solicitudes/mias')
      .then(({ data }) => setSolicitudes(data))
      .catch(() => setFetchError('No se pudieron cargar tus solicitudes.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 grid gap-8">
      {/* ── Datos de la cuenta ── */}
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Mi cuenta</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">
          {user?.nombre} {user?.apellido}
        </h1>
        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">Correo</dt>
            <dd className="font-semibold">{user?.correo}</dd>
          </div>
          <div>
            <dt className="text-muted">Rol</dt>
            <dd className="font-semibold">{user?.rol}</dd>
          </div>
          <div>
            <dt className="text-muted">Documento</dt>
            <dd className="font-semibold">
              {user?.tipo_documento} {user?.numero_documento}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Teléfono</dt>
            <dd className="font-semibold">{user?.telefono}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted">Dirección</dt>
            <dd className="font-semibold">{user?.direccion}</dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/servicios" className="rounded-full bg-accent px-5 py-3 font-semibold text-white">
            Ver servicios
          </Link>
          <Link to="/" className="rounded-full border border-slate-300 px-5 py-3 font-semibold">
            Ir al inicio
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-slate-300 px-5 py-3 font-semibold"
          >
            Cerrar sesión
          </button>
        </div>
      </section>

      {/* ── Mis solicitudes ── */}
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-2xl font-bold">Mis solicitudes</h2>
        <p className="mt-1 text-sm text-muted">
          Historial de servicios que has solicitado a Norte Digital.
        </p>

        {loading ? (
          <p className="mt-4 text-muted">Cargando solicitudes...</p>
        ) : fetchError ? (
          <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{fetchError}</p>
        ) : solicitudes.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-mist px-5 py-6 text-center text-sm text-muted">
            Aún no tienes solicitudes.{' '}
            <Link to="/servicios" className="font-semibold text-accent-strong underline">
              Explora nuestros servicios
            </Link>
            .
          </div>
        ) : (
          <ul className="mt-5 grid gap-4" role="list">
            {solicitudes.map((s) => (
              <li
                key={s.id}
                className="flex flex-col gap-2 rounded-2xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-ink">{s.servicio_nombre ?? `Servicio #${s.servicio_id}`}</p>
                  <p className="mt-0.5 text-xs text-muted">Enviada el {formatDate(s.creado_en)}</p>
                  {s.mensaje ? (
                    <p className="mt-1 text-sm text-muted italic">"{s.mensaje}"</p>
                  ) : null}
                </div>
                <span
                  className={`shrink-0 self-start rounded-full px-3 py-1 text-xs font-bold capitalize sm:self-auto ${ESTADO_BADGE[s.estado] ?? 'bg-slate-100 text-slate-600'}`}
                >
                  {s.estado.replace('_', ' ')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
