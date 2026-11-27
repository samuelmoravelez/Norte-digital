import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, readToken } from '../utils/api'
import { AuthContext, TOKEN_KEY, USER_KEY } from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(readToken()))

  useEffect(() => {
    const token = readToken()
    if (!token) return

    api
      .get('/api/auth/me')
      .then(({ data }) => {
        setUser(data)
        const storage = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage
        storage.setItem(USER_KEY, JSON.stringify(data))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        sessionStorage.removeItem(TOKEN_KEY)
        sessionStorage.removeItem(USER_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async ({ correo, password, recordar }) => {
    const { data } = await api.post('/api/auth/login', { correo, password, recordar })
    const storage = recordar ? localStorage : sessionStorage
    const other = recordar ? sessionStorage : localStorage
    other.removeItem(TOKEN_KEY)
    other.removeItem(USER_KEY)
    storage.setItem(TOKEN_KEY, data.access_token)
    storage.setItem(USER_KEY, JSON.stringify(data.usuario))
    setUser(data.usuario)
    return data.usuario
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const hasPermission = useCallback(
    (permiso) => Boolean(user?.permisos?.includes(permiso)),
    [user],
  )

  const value = useMemo(
    () => ({ user, loading, login, logout, hasPermission }),
    [user, loading, login, logout, hasPermission],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
