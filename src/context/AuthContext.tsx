import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAuth, getAuthState, setAuth, subscribeAuth } from '../lib/authStore'
import type { User } from '../types/auth.types'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  setSession: (accessToken: string, user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const state = useSyncExternalStore(subscribeAuth, getAuthState)

  const value: AuthContextValue = {
    user: state.user,
    isAuthenticated: state.accessToken !== null,
    setSession: setAuth,
    logout: () => {
      clearAuth()
      navigate('/login', { replace: true })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
