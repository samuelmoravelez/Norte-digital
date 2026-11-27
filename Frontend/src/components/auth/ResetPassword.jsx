import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api, errorMessage } from '../../utils/api'
import { fieldVisual, isPasswordValid } from '../../utils/validators'
import FormField from '../ui/FormField'
import PasswordChecklist from '../ui/PasswordChecklist'

export default function ResetPassword() {
  const location = useLocation()
  const [token, setToken] = useState(location.state?.token ?? '')
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const tokenValid = token.trim().length >= 10
  const passwordValid = useMemo(
    () => isPasswordValid(password, '', '', confirmar),
    [password, confirmar],
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    setSuccess('')
    setError('')
    if (!tokenValid || !passwordValid) return
    setBusy(true)
    try {
      const { data } = await api.post('/api/auth/restablecer', { token: token.trim(), password })
      setSuccess(data.mensaje)
      setToken('')
      setPassword('')
      setConfirmar('')
      setSubmitted(false)
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible restablecer la contraseña.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-14">
      <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold tracking-[0.18em] text-accent-strong uppercase">Seguridad</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold">Restablecer contraseña</h1>
        <p className="mt-2 text-muted">Ingresa el token de recuperación y define tu nueva contraseña.</p>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField
            id="restablecer-token"
            label="Token de recuperación"
            required
            autoComplete="one-time-code"
            maxLength={120}
            placeholder="Pega aquí el token recibido"
            value={token}
            state={fieldVisual(tokenValid, token, submitted)}
            message={fieldVisual(tokenValid, token, submitted) === 'invalid' ? 'El token no es válido.' : ''}
            onChange={(event) => {
              setToken(event.target.value)
              setError('')
              setSuccess('')
            }}
          />
          <FormField
            id="restablecer-password"
            label="Nueva contraseña"
            type="password"
            required
            autoComplete="new-password"
            maxLength={64}
            value={password}
            state={fieldVisual(passwordValid, password, submitted)}
            message={submitted && !passwordValid ? 'La contraseña no cumple los requisitos.' : ''}
            onChange={(event) => {
              setPassword(event.target.value)
              setError('')
              setSuccess('')
            }}
          />
          <FormField
            id="restablecer-confirmar"
            label="Confirmar contraseña"
            type="password"
            required
            autoComplete="new-password"
            maxLength={64}
            value={confirmar}
            state={fieldVisual(password !== '' && password === confirmar, confirmar, submitted)}
            message={submitted && password !== confirmar ? 'Las contraseñas no coinciden.' : ''}
            onChange={(event) => {
              setConfirmar(event.target.value)
              setError('')
              setSuccess('')
            }}
          />
          <PasswordChecklist password={password} confirm={confirmar} showMatch showIdentity={false} />
          {success ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">{success}</p> : null}
          {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Guardando...' : 'Restablecer contraseña'}
          </button>
          <Link className="text-sm font-semibold text-accent-strong" to="/login">Volver al inicio de sesión</Link>
        </form>
      </section>
    </main>
  )
}
