import { createContext, useContext, useState, useCallback } from 'react'
import { apiLogin, apiLogout, apiGetMe } from '../api/auth'

const AuthContext = createContext(null)

const TOKEN_KEY = 'vc_token'
const USER_KEY  = 'vc_user'

// Normalize MongoDB _id → id so the whole app uses u.id consistently
const normalizeUser = (u) => {
  if (!u) return null
  const { _id, ...rest } = u
  return { id: u.id || (_id?.toString?.() ?? _id) || '', ...rest }
}

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
  })
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null)

  const persistSession = (u, t) => {
    const safe = normalizeUser(u)
    setUser(safe)
    setToken(t)
    localStorage.setItem(USER_KEY,  JSON.stringify(safe))
    localStorage.setItem(TOKEN_KEY, t)
  }

  const clearSession = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(TOKEN_KEY)
  }

  // Called by LoginPage
  const login = useCallback(async (email, password) => {
    const { user: u, token: t } = await apiLogin({ email, password })
    persistSession(u, t)
    return u
  }, [])

  // Called by RegisterPage after successful sign-up
  const loginWithSession = useCallback((u, t) => {
    persistSession(u, t)
  }, [])

  const logout = useCallback(async () => {
    try { await apiLogout(token) } catch (_) {}
    clearSession()
  }, [token])

  // Validate token on app boot (optional — call from a useEffect if needed)
  const refreshUser = useCallback(async () => {
    if (!token) return
    try {
      const { user: u } = await apiGetMe(token)
      const safe = normalizeUser(u)
      setUser(safe)
      localStorage.setItem(USER_KEY, JSON.stringify(safe))
    } catch (_) {
      clearSession()
    }
  }, [token])

  return (
    <AuthContext.Provider value={{
      user, token, login, loginWithSession, logout, refreshUser,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
