import type { User } from '../types/auth.types'

type Listener = () => void

interface AuthState {
  accessToken: string | null
  user: User | null
}

let state: AuthState = { accessToken: null, user: null }
const listeners = new Set<Listener>()

export function getAuthState(): AuthState {
  return state
}

export function setAuth(accessToken: string, user: User): void {
  state = { accessToken, user }
  listeners.forEach((listener) => listener())
}

export function clearAuth(): void {
  state = { accessToken: null, user: null }
  listeners.forEach((listener) => listener())
}

export function subscribeAuth(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
