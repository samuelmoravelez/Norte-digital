import { createContext, useContext } from 'react'

export const TOKEN_KEY = 'nd_token'
export const USER_KEY = 'nd_user'

export const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}

export function destinationForRole(rol) {
  if (rol === 'Administrador' || rol === 'Empleado') return '/admin'
  return '/cuenta'
}
