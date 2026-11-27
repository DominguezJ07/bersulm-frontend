import { createContext, useEffect, useMemo, useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { authService } from '@/services/auth.service'
import { setAuthToken } from '@/lib/api'
import { STORAGE_KEYS } from '@/constants/storage'
import { AUTH_EXPIRED_EVENT, clearStoredSession, isTokenExpired } from '@/lib/authSession'
import type { User, LoginPayload, RegisterPayload } from '@/types'

interface AuthContextValue {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  updateUser: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN)
    const savedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
    if (isTokenExpired(savedToken)) {
      if (savedRefreshToken) {
        return savedToken
      }
      clearStoredSession()
      return null
    }
    return savedToken
  })
  const [user, setUser] = useState<User | null>(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN)
    const savedRefreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
    if (isTokenExpired(savedToken) && !savedRefreshToken) {
      clearStoredSession()
      return null
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [isLoading, setIsLoading] = useState(false)

  const isAuthenticated = Boolean(token)

  // Escuchar 'bersulm:token-refreshed' para actualizar el token en el estado de React
  useEffect(() => {
    const handleTokenRefreshed = (event: Event) => {
      const customEvent = event as CustomEvent<string>
      const newToken = customEvent.detail
      if (newToken) {
        setToken(newToken)
      }
    }

    window.addEventListener('bersulm:token-refreshed', handleTokenRefreshed)
    return () => {
      window.removeEventListener('bersulm:token-refreshed', handleTokenRefreshed)
    }
  }, [])

  // Configurar axios con el token guardado al montar y sincronizar usuario con /auth/me
  useEffect(() => {
    if (!token) return

    setAuthToken(token)

    const syncUser = async () => {
      try {
        const fresh = await authService.me()
        if (fresh) {
          setUser((prev) => {
            const updated = { ...prev, ...fresh }
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated))
            return updated
          })
        }
      } catch {
        // Errores: ignorar (no cerrar sesión por esto)
      }
    }

    syncUser()
  }, [token])

  // Conectar socket al montar si ya hay sesión activa
  // Esto es CRÍTICO para que las notificaciones funcionen
  // después de recargar la página sin hacer login de nuevo
  useEffect(() => {
    if (token && user) {
      const userId = user._id || user.id || ''
      if (userId) {
        import('@/lib/socket').then(({ connectSocket }) => {
          connectSocket(token, userId)
        })
      }
    }
  }, [])

  // Escuchar expiración de autenticación para sincronizar estado sin navegar
  useEffect(() => {
    const handleAuthExpired = () => {
      queryClient.clear()
      setToken(null)
      setUser(null)
      setAuthToken(null)
      import('@/lib/socket').then(({ disconnectSocket }) => {
        disconnectSocket()
      })
    }

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired)
    }
  }, [queryClient])

  const login = useCallback(async (payload: LoginPayload) => {
    setIsLoading(true)
    try {
      const response = await authService.login(payload)
      const data = response?.data
      const tokenValue =
        data?.token ||
        (data as unknown as { accessToken?: string })?.accessToken
      const userData = data?.user

      if (!tokenValue || !userData) {
        throw new Error('Respuesta de login inválida')
      }

      const refreshToken = (data as { refreshToken?: string }).refreshToken
      if (refreshToken) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
      }

      setToken(tokenValue)
      setUser(userData)
      setAuthToken(tokenValue)

      localStorage.setItem(STORAGE_KEYS.TOKEN, tokenValue)
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData))

      const userId = userData._id || userData.id || ''
      const { connectSocket } = await import('@/lib/socket')
      connectSocket(tokenValue, userId)

      try {
        const { requestFcmToken } = await import('@/lib/firebase')
        const fcmToken = await requestFcmToken()
        if (fcmToken) {
          await authService.sendFcmToken(fcmToken)
        }
      } catch { /* FCM not critical */ }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true)
    try {
      const response = await authService.register(payload)
      const data = response?.data
      const tokenValue =
        data?.token ||
        (data as unknown as { accessToken?: string })?.accessToken
      const rawUser = data?.user

      if (tokenValue && rawUser) {
        const memberCode =
          rawUser.memberCode ?? (data as any)?.memberCode ?? null
        const userData: User = { ...rawUser, memberCode }

        const refreshToken = (data as { refreshToken?: string }).refreshToken
        if (refreshToken) {
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
        }

        setToken(tokenValue)
        setUser(userData)
        setAuthToken(tokenValue)

        localStorage.setItem(STORAGE_KEYS.TOKEN, tokenValue)
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData))

        const userId = userData._id || userData.id || ''
        if (userId) {
          import('@/lib/socket').then(({ connectSocket }) => {
            connectSocket(tokenValue, userId)
          })
        }
      }
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          data?: {
            message?: string
            error?: string
            errors?: string[]
          }
        }
        message?: string
      }
      const msg =
        apiError?.response?.data?.message ||
        apiError?.response?.data?.error ||
        apiError?.response?.data?.errors?.[0] ||
        apiError?.message ||
        'Error al conectar con el servidor'
      throw new Error(msg)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const updateUser = useCallback((userData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null
      // NUNCA sobrescribe memberCode: elimina memberCode del objeto parcial antes de mezclar
      const { memberCode: _omitted, ...cleanPartial } = userData
      const updated = { ...prev, ...cleanPartial }
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated))
      return updated
    })
  }, [])

  const logout = useCallback(() => {
    queryClient.clear()
    clearStoredSession()
    setToken(null)
    setUser(null)
    setAuthToken(null)
    import('@/lib/socket').then(({ disconnectSocket }) =>
      disconnectSocket()
    )
  }, [queryClient])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      isLoading,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, token, isAuthenticated, isLoading,
     login, register, logout, updateUser],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
