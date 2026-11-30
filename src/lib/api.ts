import axios, { type InternalAxiosRequestConfig } from 'axios'
import toast from 'react-hot-toast'
import { STORAGE_KEYS } from '@/constants/storage'
import { getApiErrorCode, getApiErrorMessage } from './apiError'
import { clearStoredSession, notifyAuthExpired } from './authSession'

interface CustomRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

export function getAuthToken(): string | null {
  return authToken
}

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

api.interceptors.request.use(
  (config) => {
    if (authToken && config.headers) {
      config.headers.Authorization = `Bearer ${authToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

const AUTH_EXCLUDED_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh-token']

let refreshInFlight: Promise<string> | null = null

function handleAuthFailure(error: unknown) {
  authToken = null
  clearStoredSession()
  notifyAuthExpired()
  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
  return Promise.reject(error)
}

export function refreshAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = requestNewAccessToken().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

async function requestNewAccessToken(): Promise<string> {
  const sessionToken = authToken
  try {
    const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
    if (!storedRefreshToken) {
      return handleAuthFailure(new Error('No refresh token available'))
    }

    const response = await axios.post(
      '/api/v1/auth/refresh-token',
      { refreshToken: storedRefreshToken },
      {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' },
      }
    )

    if (authToken !== sessionToken) {
      throw new Error('La sesión cambió durante la renovación')
    }

    const resData = response.data?.data || response.data
    const newToken: string | undefined = resData?.token || resData?.accessToken
    const newRefreshToken: string | undefined = resData?.refreshToken

    if (!newToken) {
      throw new Error('Formato de token inválido en refresh')
    }

    localStorage.setItem(STORAGE_KEYS.TOKEN, newToken)
    if (newRefreshToken) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken)
    }
    setAuthToken(newToken)
    window.dispatchEvent(
      new CustomEvent('bersulm:token-refreshed', { detail: newToken })
    )
    return newToken
  } catch (error: unknown) {
    if (authToken !== sessionToken) throw error
    const status = (error as { response?: { status?: number } })?.response?.status
    if (status === 401 || status === 403) {
      return handleAuthFailure(error)
    }

    toast.error(getApiErrorMessage(error, 'Problema de conexión. Intenta de nuevo.'), {
      id: 'refresh-connection-error',
    })
    throw error
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config as CustomRequestConfig | undefined
    const requestUrl: string = originalRequest?.url || ''

    // 1. El formulario muestra el error de cuenta bloqueada al iniciar sesión.
    if (
      error?.response?.status === 403 &&
      getApiErrorCode(error) === 'ACCOUNT_BLOCKED'
    ) {
      if (requestUrl !== '/auth/login') {
        toast.error(getApiErrorMessage(error, 'Tu cuenta está bloqueada. Contacta a la barbería.'))
      }
      return handleAuthFailure(error)
    }

    // 2. Ante 503: no cerrar sesión (solo rechazar)
    if (error?.response?.status === 503) {
      return Promise.reject(error)
    }

    // 3. Interceptor de respuesta ante 401 en peticiones no excluidas y sin config._retry
    const isExcludedEndpoint = AUTH_EXCLUDED_ENDPOINTS.some((path) =>
      requestUrl.includes(path)
    )

    if (error?.response?.status === 401) {
      if (isExcludedEndpoint) {
        return Promise.reject(error)
      }

      if (originalRequest?._retry) {
        return handleAuthFailure(error)
      }

      if (originalRequest) {
        originalRequest._retry = true
      }

      const newToken = await refreshAccessToken()
      if (originalRequest) {
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }
        return api(originalRequest)
      }
    }

    return Promise.reject(error)
  },
)

export default api
