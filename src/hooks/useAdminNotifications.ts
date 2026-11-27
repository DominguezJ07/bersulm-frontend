import { useContext } from 'react'
import {
  AdminNotificationsContext,
  type AdminNotificationsContextType,
  type AdminNotification,
} from '@/context/AdminNotificationsContext'

export type { AdminNotification, AdminNotificationsContextType }

export const useAdminNotifications = (): AdminNotificationsContextType => {
  const context = useContext(AdminNotificationsContext)
  if (!context) {
    throw new Error(
      'useAdminNotifications debe ser usado dentro de un AdminNotificationsProvider'
    )
  }
  return context
}
