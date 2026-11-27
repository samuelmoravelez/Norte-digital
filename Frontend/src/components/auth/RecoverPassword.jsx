import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../../utils/api'
import { EMAIL_REGEX, fieldVisual } from '../../utils/validators'
import FormField from '../ui/FormField'

export default function RecoverPassword() {
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [token, setToken] = useState('')
  const valid = useMemo(() => EMAIL_REGEX.test(correo.trim()), [correo])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    setSuccess('')
    setError('')
    setToken('')
    if (!valid) return
    setBusy(true)
    try {
      const { data } = await api.post('/api/auth/recuperar', { correo: correo.trim().toLowerCase() })
      setSuccess(data.mensaje)
      setToken(data.token ?? '')
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible recuperar la contraseña.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-14">
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Recuperación</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Recuperar contraseña</h1>
        <p className="mt-2 text-muted">Escribe el correo de tu cuenta para registrar la solicitud.</p>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField
            id="recuperar-correo"
            label="Correo electrónico"
            type="email"
            required
            autoComplete="email"
            maxLength={120}
            value={correo}
            state={fieldVisual(valid, correo, submitted)}
            message={fieldVisual(valid, correo, submitted) === 'invalid' ? 'Ingresa un correo electrónico válido.' : ''}
            onChange={(event) => {
              setCorreo(event.target.value)
              setError('')
              setSuccess('')
            }}
          />
          {success ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">{success}</p> : null}
          {token ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-mist px-4 py-3 text-sm">
              <p className="font-semibold text-ink">Token de recuperación</p>
              <code className="mt-1 block break-all text-xs text-accent-strong">{token}</code>
              <button
                type="button"
                className="mt-3 rounded-full bg-accent-strong px-4 py-2 text-sm font-semibold text-white"
                onClick={() => navigate('/restablecer', { state: { token } })}
              >
                Restablecer contraseña
              </button>
            </div>
          ) : null}
          {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Enviando...' : 'Recuperar contraseña'}
          </button>
          <Link className="text-sm font-semibold text-accent-strong" to="/login">Volver al inicio de sesión</Link>
        </form>
      </section>
    </main>
  )
}
