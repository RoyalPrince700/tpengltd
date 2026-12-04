import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, type AuthUser } from '../lib/api'

const TOKEN_KEY = 'tpeng_token'

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  signin: (email: string, password: string) => Promise<{ user: AuthUser; token: string }>
  signup: (payload: {
    name: string
    email: string
    phone?: string
    password: string
  }) => Promise<{ user: AuthUser; token: string }>
  refreshUser: () => Promise<AuthUser | null>
  setUser: (user: AuthUser | null) => void
  signout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem(TOKEN_KEY)
    if (!currentToken) {
      setUser(null)
      setToken(null)
      return null
    }

    const result = await api<{ success: boolean; user: AuthUser }>('/api/auth/me', {
      token: currentToken,
    })
    setToken(currentToken)
    setUser(result.user)
    return result.user
  }, [])

  useEffect(() => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    api<{ success: boolean; user: AuthUser }>('/api/auth/me', { token })
      .then((result) => {
        if (active) setUser(result.user)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        if (active) {
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const persist = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const signin = useCallback(
    async (email: string, password: string) => {
      const result = await api<{ success: boolean; token: string; user: AuthUser }>(
        '/api/auth/signin',
        { method: 'POST', body: { email, password } },
      )
      persist(result.token, result.user)
      return { user: result.user, token: result.token }
    },
    [persist],
  )

  const signup = useCallback(
    async (payload: { name: string; email: string; phone?: string; password: string }) => {
      const result = await api<{ success: boolean; token: string; user: AuthUser }>(
        '/api/auth/signup',
        { method: 'POST', body: payload },
      )
      persist(result.token, result.user)
      return { user: result.user, token: result.token }
    },
    [persist],
  )

  const signout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, token, loading, signin, signup, refreshUser, setUser, signout }),
    [user, token, loading, signin, signup, refreshUser, signout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
