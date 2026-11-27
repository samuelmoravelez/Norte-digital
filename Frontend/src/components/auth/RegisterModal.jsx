import { useMemo, useState } from 'react'
import { api, errorMessage } from '../../utils/api'
import {
  ADDRESS_REGEX,
  DOC_REGEX,
  DOCUMENT_TYPES,
  EMAIL_REGEX,
  NAME_REGEX,
  PHONE_REGEX,
  fieldVisual,
  isPasswordValid,
} from '../../utils/validators'
import FormField from '../ui/FormField'
import Modal from '../ui/Modal'
import PasswordChecklist from '../ui/PasswordChecklist'

const initialForm = {
  nombre: '',
  apellido: '',
  tipo_documento: '',
  numero_documento: '',
  direccion: '',
  telefono: '',
  correo: '',
  password: '',
  confirmar: '',
  acepta_datos: false,
}

const messages = {
  nombre: 'Usa solo letras, entre 2 y 40 caracteres.',
  apellido: 'Usa solo letras, entre 2 y 40 caracteres.',
  tipo_documento: 'Selecciona el tipo de documento.',
  numero_documento: 'Entre 5 y 20 caracteres, sin espacios ni símbolos.',
  direccion: 'Ingresa una dirección entre 5 y 120 caracteres.',
  telefono: 'Usa de 7 a 15 dígitos. El símbolo + es opcional.',
  correo: 'Ingresa un correo electrónico válido.',
  password: 'La contraseña todavía no cumple todos los requisitos.',
  confirmar: 'La confirmación debe coincidir con la contraseña.',
  acepta_datos: 'Debes aceptar el tratamiento de datos personales.',
}

function validityOf(form) {
  return {
    nombre: NAME_REGEX.test(form.nombre.trim()),
    apellido: NAME_REGEX.test(form.apellido.trim()),
    tipo_documento: form.tipo_documento !== '',
    numero_documento: DOC_REGEX.test(form.numero_documento.trim()),
    direccion: ADDRESS_REGEX.test(form.direccion.trim()),
    telefono: PHONE_REGEX.test(form.telefono.trim()),
    correo: EMAIL_REGEX.test(form.correo.trim()),
    password: isPasswordValid(form.password, form.nombre, form.apellido, form.confirmar),
    confirmar: form.confirmar.length > 0 && form.password === form.confirmar,
    acepta_datos: form.acepta_datos === true,
  }
}

export default function RegisterModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const validity = useMemo(() => validityOf(form), [form])

  const update = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.values(validity).some((item) => !item)) return

    setBusy(true)
    try {
      const payload = { ...form }
      delete payload.confirmar
      await api.post('/api/auth/registro', {
        ...payload,
        nombre: payload.nombre.trim(),
        apellido: payload.apellido.trim(),
        numero_documento: payload.numero_documento.trim(),
        direccion: payload.direccion.trim(),
        telefono: payload.telefono.trim(),
        correo: payload.correo.trim().toLowerCase(),
      })
      onSuccess()
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible crear la cuenta.'))
    } finally {
      setBusy(false)
    }
  }

  const field = (name, label, extra = {}) => (
    <FormField
      id={`registro-${name}`}
      label={label}
      value={form[name]}
      required
      state={fieldVisual(validity[name], form[name], submitted)}
      message={fieldVisual(validity[name], form[name], submitted) === 'invalid' ? messages[name] : ''}
      onChange={(event) => update(name, event.target.value)}
      {...extra}
    />
  )

  return (
    <Modal title="Crear una cuenta" onClose={onClose} size="lg">
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
        {field('nombre', 'Nombre', { autoComplete: 'given-name', maxLength: 40 })}
        {field('apellido', 'Apellido', { autoComplete: 'family-name', maxLength: 40 })}
        {field('tipo_documento', 'Tipo de documento', { type: 'select', options: DOCUMENT_TYPES })}
        {field('numero_documento', 'Número de documento', { maxLength: 20 })}
        {field('direccion', 'Dirección', { autoComplete: 'street-address', maxLength: 120 })}
        {field('telefono', 'Teléfono', { autoComplete: 'tel', maxLength: 15, placeholder: '3001234567' })}
        <div className="md:col-span-2">
          {field('correo', 'Correo electrónico', { type: 'email', autoComplete: 'email', maxLength: 120 })}
        </div>
        {field('password', 'Contraseña', { type: 'password', autoComplete: 'new-password', maxLength: 64 })}
        {field('confirmar', 'Confirmación de contraseña', { type: 'password', autoComplete: 'new-password', maxLength: 64 })}
        <div className="md:col-span-2">
          <PasswordChecklist
            password={form.password}
            nombre={form.nombre}
            apellido={form.apellido}
            confirm={form.confirmar}
            showMatch
          />
        </div>
        <label className="md:col-span-2 flex items-start gap-3 rounded-2xl bg-mist p-4 text-sm">
          <input
            type="checkbox"
            checked={form.acepta_datos}
            onChange={(event) => update('acepta_datos', event.target.checked)}
            className="mt-1"
          />
          <span>
            Acepto el tratamiento de datos personales para crear mi cuenta y contactarme sobre los servicios de Norte Digital.
            <strong className={`mt-1 block ${form.acepta_datos ? 'text-emerald-700' : submitted ? 'text-rose-600' : 'text-muted'}`}>
              {form.acepta_datos ? 'Válido' : submitted ? messages.acepta_datos : 'Pendiente'}
            </strong>
          </span>
        </label>
        {error ? (
          <p className="md:col-span-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </p>
        ) : null}
        <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-full border border-slate-300 px-5 py-3 font-semibold">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60"
          >
            {busy ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
