import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearAuth, getAuthState, setAuth } from './authStore'
import type { LoginResponse } from '../types/auth.types'

const baseURL = import.meta.env.VITE_API_BASE_URL

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
})

const REFRESH_URL = '/api/v1/auth/refresh'
const NO_REFRESH_RETRY_URLS = ['/api/v1/auth/login', '/api/v1/auth/refresh']

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean
}

apiClient.interceptors.request.use((config) => {
  const { accessToken } = getAuthState()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

let refreshPromise: Promise<string> | null = null

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<LoginResponse>(REFRESH_URL, null, { baseURL, withCredentials: true })
      .then(({ data }) => {
        setAuth(data.access_token, data.user)
        return data.access_token
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined

    const shouldAttemptRefresh =
      error.response?.status === 401 &&
      config &&
      !config._retried &&
      !NO_REFRESH_RETRY_URLS.some((url) => config.url?.includes(url))

    if (!shouldAttemptRefresh) {
      return Promise.reject(error)
    }

    config._retried = true

    try {
      const accessToken = await refreshAccessToken()
      config.headers.Authorization = `Bearer ${accessToken}`
      return apiClient(config)
    } catch (refreshError) {
      clearAuth()
      window.location.assign('/login')
      return Promise.reject(refreshError)
    }
  },
)
