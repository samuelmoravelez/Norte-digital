import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/auth-context'
import { useNotify } from '../../context/notify-context'
import { api, errorMessage } from '../../utils/api'
import {
  DOC_REGEX,
  EMAIL_REGEX,
  NAME_REGEX,
  PHONE_REGEX,
  fieldVisual,
  isPasswordValid,
} from '../../utils/validators'
import ConfirmDialog from '../ui/ConfirmDialog'
import FormField from '../ui/FormField'
import Modal from '../ui/Modal'
import PasswordChecklist from '../ui/PasswordChecklist'

function validate(values, fields, mode) {
  const errors = {}
  const personForm = fields.some((field) => field.name === 'apellido')
  fields.forEach((field) => {
    const value = values[field.name]
    if (field.type === 'checkboxes') {
      if (field.required && (!Array.isArray(value) || value.length === 0)) {
        errors[field.name] = 'Selecciona al menos una opción.'
      }
      return
    }
    const text = String(value ?? '').trim()
    const required = field.required || (field.name === 'password' && mode === 'create')
    if (required && !text) {
      errors[field.name] = 'Este campo es obligatorio.'
      return
    }
    if (!text) return
    if (field.type === 'email' && !EMAIL_REGEX.test(text)) errors[field.name] = 'Correo inválido.'
    if (field.name === 'telefono' && !PHONE_REGEX.test(text)) errors[field.name] = 'Teléfono inválido.'
    if (field.name === 'numero_documento' && !DOC_REGEX.test(text)) errors[field.name] = 'Documento inválido.'
    if (field.name === 'codigo' && !/^[a-z0-9]+\.[a-z0-9]+$/.test(text)) {
      errors[field.name] = 'Usa el formato modulo.accion en minúsculas.'
    }
    if (personForm && (field.name === 'nombre' || field.name === 'apellido') && !NAME_REGEX.test(text)) {
      errors[field.name] = 'Solo letras, entre 2 y 40 caracteres.'
    }
    if (field.name === 'password' && !isPasswordValid(text, values.nombre, values.apellido)) {
      errors[field.name] = 'La contraseña no cumple los requisitos.'
    }
    if (field.type === 'number' && (Number.isNaN(Number(text)) || Number(text) < 0)) {
      errors[field.name] = 'Ingresa un número válido.'
    }
  })
  return errors
}

function initialValues(fields, record) {
  const values = {}
  fields.forEach((field) => {
    if (!record) {
      values[field.name] = field.type === 'checkboxes' ? [] : (field.default ?? '')
      return
    }
    if (field.type === 'checkboxes') {
      const source = record[field.source] || []
      values[field.name] = source.map((item) => item.id)
      return
    }
    if (field.name === 'password') {
      values[field.name] = ''
      return
    }
    const current = record[field.name] ?? ''
    values[field.name] = field.type === 'select' ? String(current) : current
  })
  return values
}

function FormModal({ config, record, mode, optionsMap, onClose, onSaved }) {
  const [values, setValues] = useState(() => initialValues(config.fields, record))
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const errors = useMemo(() => validate(values, config.fields, mode), [values, config.fields, mode])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) return
    const payload = {}
    config.fields.forEach((field) => {
      if (field.name === 'password' && !values.password) return
      if (field.type === 'checkboxes') {
        payload[field.name] = values[field.name]
        return
      }
      const text = typeof values[field.name] === 'string' ? values[field.name].trim() : values[field.name]
      payload[field.name] = field.type === 'number' || field.name === 'rol_id' ? Number(text) : text
    })
    setBusy(true)
    try {
      if (mode === 'create') await api.post(config.endpoint, payload)
      else await api.put(`${config.endpoint}/${record.id}`, payload)
      onSaved(mode === 'create' ? 'Registro creado correctamente.' : 'Registro actualizado correctamente.')
    } catch (requestError) {
      setError(errorMessage(requestError, 'No fue posible guardar el registro.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={mode === 'create' ? `Crear en ${config.title}` : `Editar en ${config.title}`} onClose={onClose} size="lg">
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit} noValidate>
        {config.fields.map((field) => {
          if (field.type === 'checkboxes') {
            const options = optionsMap[field.optionsFrom] || []
            return (
              <fieldset key={field.name} className="md:col-span-2 rounded-2xl bg-mist p-4">
                <legend className="px-1 font-semibold">{field.label}</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {options.map((option) => {
                    const id = option[field.optionValue]
                    const checked = values[field.name].includes(id)
                    return (
                      <label key={id} className="flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setValues((current) => ({
                              ...current,
                              [field.name]: checked
                                ? current[field.name].filter((item) => item !== id)
                                : [...current[field.name], id],
                            }))
                          }}
                        />
                        <span>{field.optionLabel(option)}</span>
                      </label>
                    )
                  })}
                </div>
                {submitted && errors[field.name] ? <p className="mt-2 text-sm text-rose-600">{errors[field.name]}</p> : null}
              </fieldset>
            )
          }

          const options = field.optionsFrom
            ? (optionsMap[field.optionsFrom] || []).map((option) => ({
                value: String(option[field.optionValue]),
                label: option[field.optionLabel],
              }))
            : field.options || []
          const textValue = values[field.name] ?? ''
          const state = errors[field.name] ? 'invalid' : fieldVisual(true, textValue, submitted)
          return (
            <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
              <FormField
                id={`${config.permiso}-${field.name}`}
                label={field.label}
                type={field.type || 'text'}
                required={field.required || (field.name === 'password' && mode === 'create')}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                options={options}
                value={textValue}
                state={textValue === '' && !submitted ? 'pending' : state}
                message={submitted ? errors[field.name] : ''}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
              />
            </div>
          )
        })}
        {config.fields.some((field) => field.name === 'password') ? (
          <div className="md:col-span-2">
            <PasswordChecklist password={values.password} nombre={values.nombre} apellido={values.apellido} />
          </div>
        ) : null}
        {error ? <p className="md:col-span-2 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
        <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-full border border-slate-300 px-5 py-3 font-semibold">Cancelar</button>
          <button type="submit" disabled={busy} className="rounded-full bg-accent px-5 py-3 font-semibold text-white disabled:opacity-60">
            {busy ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function ResourcePage({ config }) {
  const { hasPermission } = useAuth()
  const { notify } = useNotify()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [optionsMap, setOptionsMap] = useState({})
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(config.endpoint)
      setRows(data)
    } catch (requestError) {
      notify(errorMessage(requestError, 'No se pudo consultar la información.'), 'error')
    } finally {
      setLoading(false)
    }
  }, [config.endpoint, notify])

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- carga inicial del módulo desde el API
    load()
    const sources = [...new Set(config.fields.filter((field) => field.optionsFrom).map((field) => field.optionsFrom))]
    sources.forEach((url) => {
      api.get(url).then(({ data }) => {
        setOptionsMap((current) => ({ ...current, [url]: data }))
      }).catch(() => {})
    })
  }, [load, config.fields])

  const filtered = rows.filter((row) => JSON.stringify(row).toLowerCase().includes(search.trim().toLowerCase()))
  const canCreate = hasPermission(`${config.permiso}.crear`)
  const canEdit = hasPermission(`${config.permiso}.editar`)
  const canDelete = hasPermission(`${config.permiso}.eliminar`)

  const changeStatus = async (row, estado) => {
    try {
      await api.patch(`${config.endpoint}/${row.id}/estado`, { estado })
      notify(estado === 'activo' ? 'Registro activado.' : 'Registro desactivado.', 'success')
      await load()
    } catch (requestError) {
      notify(errorMessage(requestError, 'No se pudo cambiar el estado.'), 'error')
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      await api.delete(`${config.endpoint}/${confirm.id}`)
      notify('Registro desactivado correctamente.', 'success')
      setConfirm(null)
      await load()
    } catch (requestError) {
      notify(errorMessage(requestError, 'No se pudo eliminar el registro.'), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold">{config.title}</h1>
          <p className="text-muted">Consulta, crea, actualiza y desactiva registros según tus permisos.</p>
        </div>
        {canCreate ? (
          <button type="button" onClick={() => setModal({ mode: 'create' })} className="rounded-full bg-accent px-5 py-3 font-semibold text-white">
            Crear
          </button>
        ) : null}
      </div>
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar"
        className="mt-5 w-full rounded-2xl border border-slate-300 px-4 py-3 sm:max-w-sm"
        aria-label={`Buscar en ${config.title}`}
      />
      <div className="mt-4 overflow-x-auto rounded-3xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-mist text-ink">
            <tr>
              {config.columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-semibold">{column.label}</th>
              ))}
              <th className="px-4 py-3 font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-muted" colSpan={config.columns.length + 1}>Cargando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td className="px-4 py-6 text-muted" colSpan={config.columns.length + 1}>No hay registros para mostrar.</td></tr>
            ) : filtered.map((row) => (
              <tr key={row.id} className="border-t border-mist">
                {config.columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    {column.key === 'estado' ? (
                      <span className={`rounded-full px-2 py-1 text-xs font-bold ${row.estado === 'activo' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                        {row.estado === 'activo' ? 'Activo' : 'Inactivo'}
                      </span>
                    ) : column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {canEdit ? (
                      <button type="button" className="rounded-full bg-mist px-3 py-1 font-semibold" onClick={() => setModal({ mode: 'edit', record: row })}>
                        Editar
                      </button>
                    ) : null}
                    {canEdit && row.estado === 'inactivo' ? (
                      <button type="button" className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800" onClick={() => changeStatus(row, 'activo')}>
                        Activar
                      </button>
                    ) : null}
                    {canDelete && row.estado === 'activo' ? (
                      <button type="button" className="rounded-full bg-rose-100 px-3 py-1 font-semibold text-rose-700" onClick={() => setConfirm(row)}>
                        Eliminar
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal ? (
        <FormModal
          config={config}
          mode={modal.mode}
          record={modal.record}
          optionsMap={optionsMap}
          onClose={() => setModal(null)}
          onSaved={(message) => {
            setModal(null)
            notify(message, 'success')
            load()
          }}
        />
      ) : null}
      {confirm ? (
        <ConfirmDialog
          title="Confirmar eliminación"
          message={`¿Deseas desactivar ${confirm.nombre || confirm.codigo || 'este registro'}? El registro pasará a estado inactivo y podrá activarse de nuevo.`}
          confirmLabel="Sí, desactivar"
          busy={busy}
          onClose={() => setConfirm(null)}
          onConfirm={remove}
        />
      ) : null}
    </section>
  )
}
