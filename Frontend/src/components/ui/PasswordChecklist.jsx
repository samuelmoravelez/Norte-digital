import { passwordRules } from '../../utils/validators'

const ITEMS = [
  { key: 'length', label: 'Mínimo 10 caracteres' },
  { key: 'upper', label: 'Al menos una mayúscula' },
  { key: 'lower', label: 'Al menos una minúscula' },
  { key: 'number', label: 'Al menos un número' },
  { key: 'special', label: 'Al menos un carácter especial' },
  { key: 'identity', label: 'No contiene el nombre ni el apellido' },
  { key: 'match', label: 'Coincide con la confirmación' },
]

export default function PasswordChecklist({ password, nombre = '', apellido = '', confirm, showMatch = false, showIdentity = true }) {
  const rules = passwordRules(password, nombre, apellido, showMatch ? confirm : undefined)
  const visibleItems = ITEMS.filter((item) => {
    if (item.key === 'match') return showMatch
    if (item.key === 'identity') return showIdentity
    return true
  })

  return (
    <ul className="grid gap-1 rounded-2xl bg-mist px-3 py-3 text-sm" aria-label="Requisitos de la contraseña">
      {visibleItems.map((item) => {
        const met = rules[item.key]
        const pending = !password || (item.key === 'match' && !confirm)
        const tone = pending ? 'text-muted' : met ? 'text-emerald-700' : 'text-rose-600'
        const mark = pending ? '○' : met ? '●' : '●'
        return (
          <li key={item.key} className={`flex items-center gap-2 ${tone}`}>
            <span aria-hidden="true">{mark}</span>
            <span>
              {item.label}
              <span className="sr-only">
                {pending ? ', pendiente' : met ? ', cumplido' : ', pendiente por corregir'}
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
