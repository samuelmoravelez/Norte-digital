import { useEffect, useMemo, useState } from 'react'
import { api, errorMessage } from '../../utils/api'
import { useAuth } from '../../context/auth-context'
import { EMAIL_REGEX, NAME_REGEX, PHONE_REGEX, fieldVisual } from '../../utils/validators'
import FormField from '../../components/ui/FormField'
import Modal from '../../components/ui/Modal'

// ─── helpers ───────────────────────────────────────────────────────────────

function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)
}

// ─── tarjeta de servicio ────────────────────────────────────────────────────

function ServiceCard({ servicio, onSolicitar }) {
  return (
    <article className="flex flex-col rounded-3xl bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-ink">{servicio.nombre}</h3>
        <span className="shrink-0 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent-strong">
          {servicio.duracion}
        </span>
      </div>
      <p className="mt-3 grow text-sm leading-6 text-muted">{servicio.descripcion}</p>
      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-lg font-extrabold text-ink">{formatPrice(servicio.precio)}</span>
        <button
          type="button"
          onClick={() => onSolicitar(servicio)}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-strong"
        >
          Solicitar
        </button>
      </div>
    </article>
  )
}

// ─── modal de solicitud ──────────────────────────────────────────────────────

const emptyForm = { nombre_contacto: '', correo_contacto: '', telefono_contacto: '', mensaje: '' }

function SolicitudModal({ servicio, onClose, onSuccess }) {
  const { user } = useAuth()
  const [form, setForm] = useState(() =>
    user
      ? {
          nombre_contacto: `${user.nombre} ${user.apellido}`,
          correo_contacto: user.correo,
          telefono_contacto: user.telefono ?? '',
          mensaje: '',
        }
      : emptyForm,
  )
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const validity = useMemo(
    () => ({
      nombre_contacto: NAME_REGEX.test(form.nombre_contacto.trim()),
      correo_contacto: EMAIL_REGEX.test(form.correo_contacto.trim()),
      telefono_contacto:
        form.telefono_contacto.trim() === '' || PHONE_REGEX.test(form.telefono_contacto.trim()),
      mensaje: true, // opcional
    }),
    [form],
  )

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (!validity.nombre_contacto || !validity.correo_contacto || !validity.telefono_contacto) return
    setBusy(true)
    try {
      await api.post('/api/solicitudes', {
        servicio_id: servicio.id,
        nombre_contacto: form.nombre_contacto.trim(),
        correo_contacto: form.correo_contacto.trim().toLowerCase(),
        telefono_contacto: form.telefono_contacto.trim() || null,
        mensaje: form.mensaje.trim() || null,
      })
      onSuccess()
    } catch (err) {
      setError(errorMessage(err, 'No fue posible registrar la solicitud.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={`Solicitar: ${servicio.nombre}`} onClose={onClose}>
      <p className="mb-4 rounded-2xl bg-mist px-4 py-3 text-sm text-muted">
        Precio: <strong className="text-ink">{formatPrice(servicio.precio)}</strong> · Duración: <strong className="text-ink">{servicio.duracion}</strong>
      </p>
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        <FormField
          id="sol-nombre"
          label="Nombre completo"
          required
          maxLength={80}
          value={form.nombre_contacto}
          state={fieldVisual(validity.nombre_contacto, form.nombre_contacto, submitted)}
          message={
            fieldVisual(validity.nombre_contacto, form.nombre_contacto, submitted) === 'invalid'
              ? 'Ingresa tu nombre (solo letras, 2–40 caracteres).'
              : ''
          }
          onChange={(e) => update('nombre_contacto', e.target.value)}
        />
        <FormField
          id="sol-correo"
          label="Correo electrónico"
          type="email"
          required
          maxLength={120}
          autoComplete="email"
          value={form.correo_contacto}
          state={fieldVisual(validity.correo_contacto, form.correo_contacto, submitted)}
          message={
            fieldVisual(validity.correo_contacto, form.correo_contacto, submitted) === 'invalid'
              ? 'Ingresa un correo válido.'
              : ''
          }
          onChange={(e) => update('correo_contacto', e.target.value)}
        />
        <FormField
          id="sol-telefono"
          label="Teléfono (opcional)"
          maxLength={15}
          placeholder="3001234567"
          value={form.telefono_contacto}
          state={fieldVisual(validity.telefono_contacto, form.telefono_contacto, submitted)}
          message={
            fieldVisual(validity.telefono_contacto, form.telefono_contacto, submitted) === 'invalid'
              ? 'Ingresa un teléfono válido (7–15 dígitos).'
              : ''
          }
          onChange={(e) => update('telefono_contacto', e.target.value)}
        />
        <FormField
          id="sol-mensaje"
          label="Mensaje o detalles (opcional)"
          type="textarea"
          maxLength={500}
          value={form.mensaje}
          state="pending"
          onChange={(e) => update('mensaje', e.target.value)}
        />
        {error ? (
          <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-300 px-5 py-3 font-semibold"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Enviando...' : 'Confirmar solicitud'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ─── confirmación ────────────────────────────────────────────────────────────

function ConfirmacionModal({ servicio, onClose }) {
  return (
    <Modal title="¡Solicitud enviada!" onClose={onClose}>
      <div className="grid gap-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">✓</div>
        <p className="text-muted">
          Tu solicitud para <strong className="text-ink">{servicio.nombre}</strong> fue registrada correctamente.
          Nos pondremos en contacto contigo a la brevedad.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mx-auto rounded-full bg-accent px-6 py-3 font-semibold text-white"
        >
          Cerrar
        </button>
      </div>
    </Modal>
  )
}

// ─── página principal ────────────────────────────────────────────────────────

export default function Servicios() {
  const [servicios, setServicios] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [selected, setSelected] = useState(null)   // servicio para solicitar
  const [confirmed, setConfirmed] = useState(null) // servicio confirmado

  useEffect(() => {
    setLoading(true)
    api
      .get('/api/catalogo/servicios')
      .then(({ data }) => setServicios(data))
      .catch(() => setFetchError('No se pudo cargar el catálogo. Intenta más tarde.'))
      .finally(() => setLoading(false))
  }, [])

  const handleSuccess = () => {
    const servicio = selected
    setSelected(null)
    setConfirmed(servicio)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-14">
      <header className="mb-10">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Catálogo</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold">Nuestros servicios</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Explora lo que Norte Digital tiene para ti. Haz clic en <strong>Solicitar</strong> para registrar tu solicitud — no necesitas crear una cuenta.
        </p>
      </header>

      {loading ? (
        <p className="text-muted">Cargando catálogo...</p>
      ) : fetchError ? (
        <p className="rounded-3xl bg-rose-50 px-6 py-5 text-rose-700">{fetchError}</p>
      ) : servicios.length === 0 ? (
        <p className="text-muted">Pronto publicaremos nuestros servicios. ¡Vuelve pronto!</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
          {servicios.map((servicio) => (
            <li key={servicio.id}>
              <ServiceCard servicio={servicio} onSolicitar={setSelected} />
            </li>
          ))}
        </ul>
      )}

      {selected ? (
        <SolicitudModal
          servicio={selected}
          onClose={() => setSelected(null)}
          onSuccess={handleSuccess}
        />
      ) : null}

      {confirmed ? (
        <ConfirmacionModal servicio={confirmed} onClose={() => setConfirmed(null)} />
      ) : null}
    </main>
  )
}
