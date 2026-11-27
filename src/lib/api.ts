import axios, { type InternalAxiosRequestConfig } from 'axios'
import toast from 'react-hot-toast'
import { STORAGE_KEYS } from '@/constants/storage'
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

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: unknown) => void
}> = []

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error)
    } else if (token) {
      promise.resolve(token)
    }
  })
  failedQueue = []
}

function handleAuthFailure(error: unknown) {
  authToken = null
  clearStoredSession()
  notifyAuthExpired()
  if (window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
  return Promise.reject(error)
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config as CustomRequestConfig | undefined
    const requestUrl: string = originalRequest?.url || ''

    // 1. Ante 403 con response.data.code === 'ACCOUNT_BLOCKED':
    if (
      error?.response?.status === 403 &&
      error?.response?.data?.code === 'ACCOUNT_BLOCKED'
    ) {
      toast.error('Tu cuenta está bloqueada. Contacta a la barbería.')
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

      // Si ya hay un refresh en curso, encolar la petición y reintentarla al terminar
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (newToken: string) => {
              if (originalRequest) {
                if (originalRequest.headers) {
                  originalRequest.headers.Authorization = `Bearer ${newToken}`
                }
                resolve(api(originalRequest))
              }
            },
            reject: (err: unknown) => {
              reject(err)
            },
          })
        })
      }

      if (originalRequest) {
        originalRequest._retry = true
      }
      isRefreshing = true

      try {
        const storedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
        if (!storedRefreshToken) {
          processQueue(new Error('No refresh token available'), null)
          return handleAuthFailure(new Error('No refresh token available'))
        }

        // Llamar POST /auth/refresh-token usando axios pelado
        const response = await axios.post(
          '/api/v1/auth/refresh-token',
          { refreshToken: storedRefreshToken },
          {
            timeout: 30000,
            headers: { 'Content-Type': 'application/json' },
          }
        )

        const resData = response.data?.data || response.data
        const newToken: string | undefined = resData?.token || resData?.accessToken
        const newRefreshToken: string | undefined = resData?.refreshToken

        if (!newToken) {
          throw new Error('Formato de token inválido en refresh')
        }

        // Éxito: guardar token y refreshToken nuevos en localStorage, setAuthToken(nuevo)
        localStorage.setItem(STORAGE_KEYS.TOKEN, newToken)
        if (newRefreshToken) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken)
        }
        setAuthToken(newToken)

        // Disparar bersulm:token-refreshed
        window.dispatchEvent(
          new CustomEvent('bersulm:token-refreshed', { detail: newToken })
        )

        processQueue(null, newToken)

        if (originalRequest) {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
          }
          return api(originalRequest)
        }
      } catch (refreshError: unknown) {
        processQueue(refreshError, null)
        const status = (refreshError as { response?: { status?: number } })?.response?.status

        // Cerrar sesión SOLO si el refresh respondió 401 o 403
        if (status === 401 || status === 403) {
          return handleAuthFailure(refreshError)
        }

        // Si falló por red, timeout o 5xx: NO cerrar sesión
        toast.error('Problema de conexión. Intenta de nuevo.', {
          id: 'refresh-connection-error',
        })
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)

export default api
