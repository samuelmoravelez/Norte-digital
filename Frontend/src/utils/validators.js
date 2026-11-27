export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
export const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{2,40}$/
export const DOC_REGEX = /^[A-Za-z0-9]{5,20}$/
export const PHONE_REGEX = /^\+?[0-9]{7,15}$/
export const ADDRESS_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s#.,-]{5,120}$/

export const DOCUMENT_TYPES = [
  { value: 'CC', label: 'Cédula de ciudadanía' },
  { value: 'CE', label: 'Cédula de extranjería' },
  { value: 'TI', label: 'Tarjeta de identidad' },
  { value: 'PA', label: 'Pasaporte' },
  { value: 'NIT', label: 'NIT' },
]

export const STATUS_OPTIONS = [
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
]

export function passwordRules(password, nombre = '', apellido = '', confirm) {
  const value = password || ''
  const lower = value.toLowerCase()
  const tokens = `${nombre} ${apellido}`
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length >= 2)
  const containsIdentity = tokens.some((token) => lower.includes(token))

  return {
    length: value.length >= 10 && value.length <= 64,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    number: /\d/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
    identity: value.length > 0 && !containsIdentity,
    match: confirm === undefined ? true : confirm.length > 0 && value === confirm,
  }
}

export function isPasswordValid(password, nombre = '', apellido = '', confirm) {
  const rules = passwordRules(password, nombre, apellido, confirm)
  return Object.values(rules).every(Boolean)
}

export function fieldVisual(isValid, value, submitted) {
  const empty = value === '' || value === false || value == null
  if (empty && !submitted) return 'pending'
  return isValid ? 'valid' : 'invalid'
}
