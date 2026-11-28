import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { onSocketEvent } from '@/lib/socket'
import { useAuth } from '@/hooks/useAuth'

const STORAGE_KEY = 'bersulm_admin_notifications'
const MAX_NOTIFICATIONS = 50

export interface AdminNotification {
  id: string
  type: 'new_appointment' | 'cancelled_appointment' | 'completed_appointment'
  title: string
  message: string
  timestamp: string
  read: boolean
  appointmentId?: string
  data?: Record<string, unknown>
}

export interface AdminNotificationsContextType {
  notifications: AdminNotification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: () => void
  addNotification: (
    notification: Omit<AdminNotification, 'id' | 'timestamp' | 'read'>
  ) => void
  removeByAppointmentId: (appointmentId: string) => void
}

export const AdminNotificationsContext =
  createContext<AdminNotificationsContextType | null>(null)

function loadFromStorage(): AdminNotification[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) return []
    return (parsed as AdminNotification[]).slice(0, MAX_NOTIFICATIONS).map((notification) => ({
      ...notification,
      read: notification.read === true,
    }))
  } catch {
    return []
  }
}

function saveToStorage(notifications: AdminNotification[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications))
  } catch {
    // ignorar errores de storage
  }
}

export function AdminNotificationsProvider({
  children,
}: {
  children: ReactNode
}) {
  const { isAuthenticated, user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const queryClient = useQueryClient()

  const [notifications, setNotifications] = useState<AdminNotification[]>(() => {
    if (typeof window === 'undefined') return []
    return loadFromStorage()
  })

  // Guardar en storage solo si es admin
  useEffect(() => {
    if (isAdmin) {
      saveToStorage(notifications)
    }
  }, [notifications, isAdmin])

  const addNotification = useCallback(
    (notification: Omit<AdminNotification, 'id' | 'timestamp' | 'read'>) => {
      setNotifications((prev: AdminNotification[]) => {
        // Evitar duplicados: ignorar si ya existe una con el mismo appointmentId y type en los últimos 10 s
        if (notification.appointmentId) {
          const now = Date.now()
          const isDuplicate = prev.some((n) => {
            if (
              n.appointmentId === notification.appointmentId &&
              n.type === notification.type
            ) {
              const itemTime = new Date(n.timestamp).getTime()
              return now - itemTime < 10000
            }
            return false
          })
          if (isDuplicate) {
            return prev
          }
        }

        const newItem: AdminNotification = {
          ...notification,
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date().toISOString(),
          read: false,
        }
        return [newItem, ...prev.slice(0, MAX_NOTIFICATIONS - 1)]
      })
    },
    []
  )

  const removeByAppointmentId = useCallback((appointmentId: string) => {
    setNotifications((prev: AdminNotification[]) =>
      prev.filter((n: AdminNotification) => n.appointmentId !== appointmentId)
    )
  }, [])

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id && !notification.read
          ? { ...notification, read: true }
          : notification
      )
    )
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((prev: AdminNotification[]) =>
      prev.map((n: AdminNotification) => ({ ...n, read: true }))
    )
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignorar errores de storage
    }
  }, [])

  // Listeners de sockets (activos solo si user.role === 'admin')
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return

    const invalidateAgenda = () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    }
    const unsubResync = onSocketEvent('socket:resync', invalidateAgenda)

    const unsubCreated = onSocketEvent(
      'appointment:created',
      (data: unknown) => {
        const d = data as {
          _id?: string
          userId?: { name?: string }
          serviceId?: { name?: string }
          date?: string
          time?: string
          status?: string
          serviceName?: string
          clientName?: string
        }
        const clientName =
          d.clientName ||
          (typeof d.userId === 'object' && d.userId?.name
            ? d.userId.name
            : 'Un cliente')
        const serviceName =
          d.serviceName ||
          (typeof d.serviceId === 'object' && d.serviceId?.name
            ? d.serviceId.name
            : 'un servicio')

        addNotification({
          type: 'new_appointment',
          title: '📅 Nueva reserva',
          message: `${clientName} reservó ${serviceName} para el ${d.date} a las ${d.time}`,
          appointmentId: d._id,
          data: d as Record<string, unknown>,
        })

        invalidateAgenda()
      }
    )

    const unsubCancelled = onSocketEvent(
      'appointment:cancelled',
      (data: unknown) => {
        const d = data as {
          _id?: string
          userId?: { name?: string }
          serviceId?: { name?: string }
          date?: string
          time?: string
          status?: string
          serviceName?: string
          clientName?: string
        }
        const clientName =
          d.clientName ||
          (typeof d.userId === 'object' && d.userId?.name
            ? d.userId.name
            : 'Un cliente')
        const serviceName =
          d.serviceName ||
          (typeof d.serviceId === 'object' && d.serviceId?.name
            ? d.serviceId.name
            : 'un servicio')

        addNotification({
          type: 'cancelled_appointment',
          title: '❌ Reserva cancelada',
          message: `${clientName} canceló ${serviceName} del ${d.date} a las ${d.time}`,
          appointmentId: d._id,
          data: d as Record<string, unknown>,
        })

        invalidateAgenda()
      }
    )

    const unsubCompleted = onSocketEvent(
      'appointment:completed',
      (data: unknown) => {
        const d = data as {
          _id?: string
          appointmentId?: string
          status?: string
          serviceName?: string
          clientName?: string
          date?: string
          time?: string
        }
        const appointmentId = d._id || d.appointmentId
        if (appointmentId) {
          removeByAppointmentId(appointmentId)
        }

        invalidateAgenda()
      }
    )

    return () => {
      unsubResync()
      unsubCreated()
      unsubCancelled()
      unsubCompleted()
    }
  }, [isAuthenticated, isAdmin, addNotification, removeByAppointmentId, queryClient])

  const unreadCount = isAdmin
    ? notifications.filter((n: AdminNotification) => !n.read).length
    : 0

  const value = useMemo(
    () => ({
      notifications: isAdmin ? notifications : [],
      unreadCount,
      markRead,
      markAllRead,
      clearAll,
      addNotification,
      removeByAppointmentId,
    }),
    [
      isAdmin,
      notifications,
      unreadCount,
      markRead,
      markAllRead,
      clearAll,
      addNotification,
      removeByAppointmentId,
    ]
  )

  return (
    <AdminNotificationsContext.Provider value={value}>
      {children}
    </AdminNotificationsContext.Provider>
  )
}

