import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AxiosError } from 'axios'
import { useNavigate } from 'react-router-dom'
import { loginSchema, type LoginFormValues } from '../schemas/auth.schema'
import { LoginFormView } from '../components/LoginFormView'
import { apiClient } from '../lib/apiClient'
import { startGoogleSignIn } from '../lib/googleAuth'
import { useAuth } from '../context/AuthContext'
import type {
  ApiErrorRateLimited,
  ApiErrorValidation,
  LoginResponse,
} from '../types/auth.types'

const LOGIN_FIELD_NAMES = ['email', 'password'] as const

export function LoginPage() {
  const navigate = useNavigate()
  const { setSession } = useAuth()
  const [formError, setFormError] = useState<string>()
  const [networkError, setNetworkError] = useState(false)
  const [rateLimitSeconds, setRateLimitSeconds] = useState<number>()
  const [googleLoading, setGoogleLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    reValidateMode: 'onBlur',
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  useEffect(() => {
    if (!rateLimitSeconds) return

    const timer = setInterval(() => {
      setRateLimitSeconds((prev) => {
        if (prev === undefined || prev <= 1) {
          clearInterval(timer)
          return undefined
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [rateLimitSeconds])

  const onSubmit = handleSubmit(async (values) => {
    setFormError(undefined)
    setNetworkError(false)

    try {
      const { data } = await apiClient.post<LoginResponse>(
        '/api/v1/auth/login',
        { email: values.email, password: values.password },
      )
      setSession(data.access_token, data.user)
      navigate('/', { replace: true })
    } catch (error) {
      if (!(error instanceof AxiosError)) {
        throw error
      }

      if (!error.response) {
        setNetworkError(true)
        return
      }

      const { status, data } = error.response

      if (status === 401) {
        setFormError('Email atau password salah.')
        return
      }

      if (status === 422) {
        const validationError = data as ApiErrorValidation
        let mapped = false
        for (const detail of validationError.detail ?? []) {
          const field = detail.loc[detail.loc.length - 1]
          if (
            typeof field === 'string' &&
            (LOGIN_FIELD_NAMES as readonly string[]).includes(field)
          ) {
            setError(field as (typeof LOGIN_FIELD_NAMES)[number], {
              message: detail.msg,
            })
            mapped = true
          }
        }
        if (!mapped) {
          setFormError('Data yang dikirim tidak valid.')
        }
        return
      }

      if (status === 429) {
        const rateLimitError = data as ApiErrorRateLimited
        setRateLimitSeconds(rateLimitError.retry_after)
        return
      }

      setFormError('Terjadi kesalahan. Silakan coba lagi.')
    }
  })

  const handleGoogleSignIn = async () => {
    setFormError(undefined)
    setNetworkError(false)
    setGoogleLoading(true)

    try {
      await startGoogleSignIn()
      // Berhasil: browser sedang redirect ke Google, komponen akan unmount.
    } catch (error) {
      setGoogleLoading(false)

      if (!(error instanceof AxiosError)) {
        throw error
      }

      if (!error.response) {
        setNetworkError(true)
        return
      }

      setFormError('Gagal memulai proses masuk dengan Google.')
    }
  }

  return (
    <LoginFormView
      register={register}
      errors={errors}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      formError={formError}
      networkError={networkError}
      onRetryNetwork={onSubmit}
      rateLimitSecondsRemaining={rateLimitSeconds}
      onGoogleSignIn={handleGoogleSignIn}
      googleLoading={googleLoading}
    />
  )
}
