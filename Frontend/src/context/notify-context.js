import { createContext, useContext } from 'react'

export const NotifyContext = createContext(null)

export function useNotify() {
  const context = useContext(NotifyContext)
  if (!context) {
    throw new Error('useNotify debe usarse dentro de NotifyProvider')
  }
  return context
}
