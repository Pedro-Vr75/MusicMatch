import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from '../hooks/auth-context'
import { api } from '../services/api'
import { closeSocket } from '../services/socket'
import type { User } from '../types/api'

/** Al cargar la app pregunta al backend si ya hay sesión (la cookie la envía el navegador). */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const logout = async () => {
    await api.logout().catch(() => {})
    closeSocket()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, setUser, logout }}>{children}</AuthContext.Provider>
}
