import { apiClient } from './apiClient'
import type { GoogleAuthorizeResponse } from '../types/auth.types'

const STATE_KEY = 'oauth_state'

export async function startGoogleSignIn(): Promise<void> {
  const { data } = await apiClient.get<GoogleAuthorizeResponse>(
    '/api/v1/auth/google/authorize',
  )
  sessionStorage.setItem(STATE_KEY, data.state)
  window.location.assign(data.authorization_url)
}

export function consumeStoredOAuthState(): string | null {
  const state = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)
  return state
}
