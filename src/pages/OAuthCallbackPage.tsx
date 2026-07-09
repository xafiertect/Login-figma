import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AxiosError } from 'axios'
import { apiClient } from '../lib/apiClient'
import { consumeStoredOAuthState } from '../lib/googleAuth'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { FormAlert } from '../components/ui/FormAlert'
import type { LoginResponse } from '../types/auth.types'

type Status = 'exchanging' | 'error'

export function OAuthCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const [status, setStatus] = useState<Status>('exchanging')
  const [errorMessage, setErrorMessage] = useState('')
  const hasRun = useRef(false)

  useEffect(() => {
    if (hasRun.current) return
    hasRun.current = true

    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const storedState = consumeStoredOAuthState()

    if (!code || !state || !storedState || state !== storedState) {
      setStatus('error')
      setErrorMessage(
        'Verifikasi keamanan gagal: state tidak cocok. Untuk melindungi akun Anda, proses masuk dibatalkan.',
      )
      return
    }

    apiClient
      .get<LoginResponse>('/api/v1/auth/google/callback', {
        params: { code, state },
      })
      .then(({ data }) => {
        setSession(data.access_token, data.user)
        navigate('/', { replace: true })
      })
      .catch((error: unknown) => {
        setStatus('error')
        if (error instanceof AxiosError && !error.response) {
          setErrorMessage('Gagal terhubung ke server. Silakan coba lagi.')
        } else {
          setErrorMessage('Gagal menyelesaikan proses masuk dengan Google.')
        }
      })
  }, [searchParams, navigate, setSession])

  if (status === 'error') {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 px-4">
        <div className="w-full max-w-sm rounded-card border border-border bg-glass p-8 text-center shadow-xl backdrop-blur-xl">
          <FormAlert message={errorMessage} />
          <Button
            className="mt-4 w-full"
            onClick={() => navigate('/login', { replace: true })}
          >
            Kembali ke halaman masuk
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white"
    >
      Menyelesaikan proses masuk...
    </div>
  )
}
