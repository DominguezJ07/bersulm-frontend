import { useRef, useEffect } from 'react'
import { Bell, X, Trash2, CalendarDays, XCircle, CheckCircle } from 'lucide-react'
import { useAdminNotifications } from '@/hooks/useAdminNotifications'
import type { AdminNotification } from '@/hooks/useAdminNotifications'

function formatTime(date: Date | string): string {
  const dateObj = typeof date === 'string'
    ? new Date(date)
    : date
  const now = new Date()
  const diff = now.getTime() - dateObj.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)

  if (minutes < 1) return 'Ahora mismo'
  if (minutes < 60) return `Hace ${minutes} min`
  if (hours < 24) return `Hace ${hours}h`
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj)
}

const TYPE_CONFIG: Record<
  AdminNotification['type'],
  { icon: typeof CalendarDays; color: string; bg: string; border: string }
> = {
  new_appointment: {
    icon: CalendarDays,
    color: 'text-gold',
    bg: 'bg-gold/10',
    border: 'border-gold/20',
  },
  cancelled_appointment: {
    icon: XCircle,
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
  },
  completed_appointment: {
    icon: CheckCircle,
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
  },
}

interface AdminNotificationsPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function AdminNotificationsPanel({
  isOpen,
  onClose,
}: AdminNotificationsPanelProps) {
  const { notifications, unreadCount, markRead, markAllRead, clearAll } =
    useAdminNotifications()
  const panelRef = useRef<HTMLDivElement>(null)

  const handleClearAll = () => {
    if (window.confirm('¿Eliminar todas las notificaciones?')) clearAll()
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node)
      ) {
        onClose()
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      ref={panelRef}
      className="fixed left-[max(1rem,env(safe-area-inset-left))] right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-50
        rounded-[20px] border border-[var(--border-color)]
        bg-[var(--bg-secondary)] shadow-2xl
        md:absolute md:left-auto md:right-0 md:top-full md:mt-2 md:w-96"
    >
      {/* Header */}
      <div className="flex items-center justify-between
        border-b border-[var(--border-color)] px-5 py-4">
        <div>
          <h3 className="font-semibold
            text-[var(--text-primary)]">
            Notificaciones
          </h3>
          {notifications.length > 0 && (
            <p className="text-xs text-[var(--text-muted)]">
              {notifications.length} notificación
              {notifications.length !== 1 ? 'es' : ''}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="flex h-8 w-8 items-center justify-center
                rounded-lg text-[var(--text-muted)] transition
                hover:bg-[var(--bg-tertiary)]
                hover:text-red-400"
              aria-label="Eliminar todas"
              title="Eliminar todas"
            >
              <Trash2 size={15} />
            </button>
          )}
          <button
            type="button"
            aria-label="Cerrar notificaciones"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center
              rounded-lg text-[var(--text-muted)] transition
              hover:bg-[var(--bg-tertiary)]
              hover:text-[var(--text-primary)]"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {notifications.length > 0 && (
        <div className="border-b border-[var(--border-color)] px-5 py-2">
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="rounded text-xs font-semibold text-[var(--gold-text)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50 disabled:no-underline"
          >
            Marcar todas como leídas
          </button>
        </div>
      )}

      {/* Lista */}
      <div className="max-h-[min(420px,65dvh)] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center
            justify-center py-12 text-center">
            <Bell size={28} className="mb-3
              text-[var(--text-muted)] opacity-40" />
            <p className="text-sm font-medium
              text-[var(--text-primary)]">
              Sin notificaciones
            </p>
            <p className="mt-1 text-xs
              text-[var(--text-muted)]">
              Las nuevas reservas y cancelaciones
              aparecerán aquí
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {notifications.map((notification) => {
              const config =
                TYPE_CONFIG[notification.type] ??
                TYPE_CONFIG.new_appointment
              const Icon = config.icon

              return (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => markRead(notification.id)}
                  className={`flex w-full gap-3 px-5 py-4 text-left
                    transition hover:bg-[var(--bg-tertiary)]/50
                    focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold
                    ${!notification.read
                      ? 'bg-gold/5'
                      : ''
                    }`}
                >
                  <span aria-hidden="true" className={`flex h-9 w-9 shrink-0
                    items-center justify-center rounded-xl
                    border ${config.bg} ${config.border}
                    ${config.color}`}>
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start
                      justify-between gap-2">
                      <span className="text-sm font-semibold
                        text-[var(--text-primary)]">
                        {notification.title}
                      </span>
                      {!notification.read && (
                        <span role="img" aria-label="Sin leer" className="mt-1 h-2 w-2
                          shrink-0 rounded-full bg-gold" />
                      )}
                    </span>
                    <span className="mt-0.5 block wrap-break-word text-xs
                      text-[var(--text-secondary)]
                      leading-relaxed">
                      {notification.message}
                    </span>
                    <span className="mt-1.5 block text-xs
                      text-[var(--text-muted)]">
                      {formatTime(notification.timestamp)}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
