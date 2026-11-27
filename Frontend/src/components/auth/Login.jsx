import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { destinationForRole, useAuth } from '../../context/auth-context'
import { errorMessage } from '../../utils/api'
import { EMAIL_REGEX, fieldVisual, isPasswordValid } from '../../utils/validators'
import FormField from '../ui/FormField'
import PasswordChecklist from '../ui/PasswordChecklist'
import RegisterModal from './RegisterModal'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ correo: '', password: '', recordar: false })
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [registerOpen, setRegisterOpen] = useState(false)

  const validity = useMemo(
    () => ({
      correo: EMAIL_REGEX.test(form.correo.trim()),
      password: isPasswordValid(form.password),
    }),
    [form],
  )

  const update = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (!validity.correo || !validity.password) return
    setBusy(true)
    try {
      const usuario = await login({
        correo: form.correo.trim().toLowerCase(),
        password: form.password,
        recordar: form.recordar,
      })
      const requested = location.state?.from
      const fallback = destinationForRole(usuario.rol)
      const target = requested && usuario.rol !== 'Cliente' && requested.startsWith('/admin') ? requested : fallback
      navigate(target, { replace: true })
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible iniciar sesión.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[1fr_0.8fr] lg:items-start">
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Acceso</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Iniciar sesión</h1>
        <p className="mt-2 text-muted">Ingresa con el correo y la contraseña de tu cuenta Norte Digital.</p>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField
            id="login-correo"
            label="Correo electrónico"
            type="email"
            required
            autoComplete="email"
            maxLength={120}
            value={form.correo}
            state={fieldVisual(validity.correo, form.correo, submitted)}
            message={fieldVisual(validity.correo, form.correo, submitted) === 'invalid' ? 'Ingresa un correo electrónico válido.' : ''}
            onChange={(event) => update('correo', event.target.value)}
          />
          <FormField
            id="login-password"
            label="Contraseña"
            type="password"
            required
            autoComplete="current-password"
            maxLength={64}
            value={form.password}
            state={fieldVisual(validity.password, form.password, submitted)}
            message={fieldVisual(validity.password, form.password, submitted) === 'invalid' ? 'La contraseña no cumple los requisitos de seguridad.' : ''}
            onChange={(event) => update('password', event.target.value)}
          />
          <PasswordChecklist password={form.password} />
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.recordar}
              onChange={(event) => update('recordar', event.target.checked)}
            />
            Recordarme / No cerrar sesión
          </label>
          {notice ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p> : null}
          {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
          <div className="mb-16 flex flex-col items-start gap-2 text-sm font-semibold">
            <Link className="text-accent-strong" to="/recuperar">¿Olvidaste tu contraseña?</Link>
            <button type="button" className="text-left text-accent-strong" onClick={() => setRegisterOpen(true)}>
              Crear una cuenta
            </button>
          </div>
        </form>
      </section>

      <aside className="rounded-[2rem] bg-navy p-6 text-white sm:p-8">
        <h2 className="font-display text-2xl font-bold">Norte Digital</h2>
        <p className="mt-2 text-sm text-sky-100">Agencia de transformación digital. Diseñamos, desarrollamos y acompañamos tu presencia en línea.</p>
        <ul className="mt-6 grid gap-3 text-sm text-sky-100">
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-accent">✦</span>
            Sitios web corporativos y tiendas en línea a medida.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-accent">✦</span>
            Identidad de marca y estrategia de contenidos.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-0.5 text-accent">✦</span>
            Acompañamiento mensual y soporte continuo.
          </li>
        </ul>
        <p className="mt-6 text-xs text-sky-200">¿Aún no tienes cuenta? Regístrate gratis y explora nuestro catálogo de servicios.</p>
      </aside>

      {registerOpen ? (
        <RegisterModal
          onClose={() => setRegisterOpen(false)}
          onSuccess={() => {
            setRegisterOpen(false)
            setNotice('Cuenta creada correctamente. Ya puedes iniciar sesión.')
            setError('')
          }}
        />
      ) : null}
    </main>
  )
}
