import { useState } from 'react'

const borders = {
  pending: 'border-slate-300 focus:border-accent',
  valid: 'border-emerald-500 focus:border-emerald-600',
  invalid: 'border-rose-500 focus:border-rose-600',
}

const captions = {
  pending: 'Pendiente',
  valid: 'Válido',
  invalid: 'Revisa este campo',
}

export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  state = 'pending',
  message,
  options = [],
  autoComplete,
  maxLength,
  placeholder,
  required = false,
}) {
  const [visible, setVisible] = useState(false)
  const inputType = type === 'password' && visible ? 'text' : type
  const describedBy = `${id}-status`
  const className = `w-full rounded-2xl border bg-white px-4 py-3 text-ink outline-none transition ${borders[state]}`

  return (
    <label className="block text-sm" htmlFor={id}>
      <span className="mb-1.5 flex items-center justify-between gap-3 font-semibold text-ink">
        <span>
          {label}
          {required ? <span className="text-rose-600"> *</span> : null}
        </span>
        <span
          id={describedBy}
          className={
            state === 'valid' ? 'text-emerald-600' : state === 'invalid' ? 'text-rose-600' : 'text-muted'
          }
        >
          {captions[state]}
        </span>
      </span>
      {type === 'textarea' ? (
        <textarea
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={state === 'invalid'}
          aria-describedby={describedBy}
          rows={3}
          className={className}
        />
      ) : type === 'select' ? (
        <select
          id={id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={state === 'invalid'}
          aria-describedby={describedBy}
          className={className}
        >
          <option value="">Selecciona una opción</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <span className="relative block">
          <input
            id={id}
            type={inputType}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            autoComplete={autoComplete}
            maxLength={maxLength}
            placeholder={placeholder}
            aria-invalid={state === 'invalid'}
            aria-describedby={describedBy}
            className={className}
          />
          {type === 'password' ? (
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-accent-strong"
              onClick={() => setVisible((current) => !current)}
            >
              {visible ? 'Ocultar' : 'Ver'}
            </button>
          ) : null}
        </span>
      )}
      {message ? <span className="mt-1 block text-rose-600">{message}</span> : null}
    </label>
  )
}
