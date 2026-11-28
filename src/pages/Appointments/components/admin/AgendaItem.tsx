import {
  AlertCircle,
  CheckCircle,
  MessageCircle,
  Phone,
  Scissors,
  XCircle,
} from 'lucide-react'
import type { AdminAppointment } from './types'

interface AgendaItemProps {
  appt: AdminAppointment
  showDate: boolean
  isBusy: boolean
  onConfirm: () => void
  onComplete: () => void
  onCancel: () => void
}

const STATUS_CONFIG = {
  pending: {
    label: 'Pendiente',
    icon: AlertCircle,
    classes: 'bg-amber-400/15 text-amber-400 border-amber-400/20',
    dotColor: 'bg-amber-400',
  },
  confirmed: {
    label: 'Confirmada',
    icon: CheckCircle,
    classes: 'bg-blue-400/15 text-blue-400 border-blue-400/20',
    dotColor: 'bg-blue-400',
  },
  completed: {
    label: 'Completada',
    icon: CheckCircle,
    classes: 'bg-green-400/15 text-green-400 border-green-400/20',
    dotColor: 'bg-green-400',
  },
  cancelled: {
    label: 'Cancelada',
    icon: XCircle,
    classes: 'bg-red-400/15 text-red-400 border-red-400/20',
    dotColor: 'bg-red-400',
  },
}

function getClientName(userId: AdminAppointment['userId']): string {
  if (typeof userId === 'object' && userId !== null) {
    return userId.name || userId.email || 'Cliente'
  }
  return 'Cliente'
}

function getClientEmail(userId: AdminAppointment['userId']): string {
  if (typeof userId === 'object' && userId !== null) {
    return userId.email || ''
  }
  return ''
}

function getClientPhone(userId: AdminAppointment['userId']): string {
  if (typeof userId === 'object' && userId !== null && userId.phone) {
    return userId.phone
  }
  return ''
}

function getServiceName(serviceId: AdminAppointment['serviceId']): string {
  if (typeof serviceId === 'object' && serviceId !== null) {
    return serviceId.name || 'Servicio'
  }
  return 'Servicio'
}

function getServiceDuration(serviceId: AdminAppointment['serviceId']): number {
  if (typeof serviceId === 'object' && serviceId !== null && serviceId.durationMin) {
    return serviceId.durationMin
  }
  return 30
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })
    .format(d)
    .toUpperCase()
}

function formatPrice(price?: number | string): string {
  if (price === undefined || price === null || price === '') return ''
  const num = typeof price === 'string' ? parseFloat(price) : price
  if (isNaN(num)) return ''
  return `$${Math.round(num).toLocaleString('es-CO')}`
}

export function AgendaItem({
  appt,
  showDate,
  isBusy,
  onConfirm,
  onComplete,
  onCancel,
}: AgendaItemProps) {
  const status = appt.status ?? 'pending'
  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending
  const StatusIcon = config.icon
  const clientName = getClientName(appt.userId)
  const clientEmail = getClientEmail(appt.userId)
  const phone = getClientPhone(appt.userId)
  const serviceName = getServiceName(appt.serviceId)
  const durationMin = getServiceDuration(appt.serviceId)

  return (
    <article className="group grid min-w-0 grid-cols-[44px_minmax(0,1fr)] gap-2 sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-4">
      {/* Columna hora */}
      <div className="pt-4 text-right">
        {showDate && (
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--gold-text)]">
            {formatShortDate(appt.date)}
          </p>
        )}
        <p className="whitespace-nowrap text-sm font-bold tabular-nums sm:text-lg text-[var(--text-primary)]">
          {appt.time}
        </p>
        <p className="text-xs text-[var(--text-muted)]">{durationMin} min</p>
      </div>

      {/* Contenedor de la tarjeta con línea de tiempo */}
      <div className="relative min-w-0 border-l border-[var(--border-color)] pl-2 sm:pl-6 pb-2">
        {/* Punto sobre la línea */}
        <span
          aria-hidden
          className={`absolute -left-[6.5px] top-6 h-3 w-3 rounded-full ring-4 ring-[var(--bg-primary)] ${config.dotColor}`}
        />

        {/* Tarjeta */}
        <div
          className={`rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 transition hover:border-gold/40 sm:p-5 ${
            status === 'cancelled' ? 'opacity-60' : ''
          }`}
        >
          {/* Fila 1 */}
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <div className="flex size-7 shrink-0 sm:size-10 items-center justify-center rounded-full bg-gold/15 text-[var(--gold-text)] font-bold">
                {clientName[0]?.toUpperCase() || 'C'}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[var(--text-primary)] truncate">
                  {clientName}
                </p>
                {clientEmail && (
                  <p className="text-xs text-[var(--text-muted)] truncate">
                    {clientEmail}
                  </p>
                )}
              </div>
            </div>

            <span
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.classes}`}
            >
              <StatusIcon size={12} />
              {config.label}
            </span>
          </div>

          {/* Fila 2 */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--text-secondary)]">
            <span className="flex min-w-0 items-center gap-1.5 wrap-anywhere">
              <Scissors size={13} className="text-gold" />
              <span>{serviceName}</span>
            </span>

            {appt.totalPrice !== undefined && appt.totalPrice !== null && (
              <span className="flex min-w-0 flex-wrap items-center gap-1.5 font-semibold text-gold [&>span]:whitespace-nowrap">
                {appt.discountReason === 'birthday' && appt.originalPrice !== undefined && (
                  <span className="font-normal text-[var(--text-muted)] line-through">
                    {formatPrice(appt.originalPrice)}
                  </span>
                )}
                {formatPrice(appt.totalPrice)}
                {appt.discountReason === 'birthday' && (
                  <span className="rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">
                    🎂 Cumpleaños
                  </span>
                )}
              </span>
            )}

            {(appt.leaguePointsAwarded ?? 0) > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-2 py-0.5 text-[10px] font-bold text-[var(--gold-text)] shadow-xs">
                +{appt.leaguePointsAwarded} pts
              </span>
            )}

            {status === 'cancelled' && appt.cancelReason && (
              <span className="wrap-anywhere text-xs text-[var(--text-muted)]">
                Motivo: {appt.cancelReason}
              </span>
            )}
          </div>

          {/* Fila 3 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3">
            {/* Izquierda (si hay phone) */}
            <div>
              {phone ? (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/57${phone.replace(/\D/g, '').replace(/^57/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-gold hover:text-[var(--gold-text)] transition"
                  >
                    <MessageCircle size={13} />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-gold hover:text-[var(--gold-text)] transition"
                  >
                    <Phone size={13} />
                    <span>Llamar</span>
                  </a>
                </div>
              ) : null}
            </div>

            {/* Derecha según estado */}
            <div className="flex min-w-0 flex-wrap items-center gap-2 ml-auto">
              {status === 'pending' && (
                <>
                  <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isBusy}
                    className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {isBusy ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-on-accent border-t-transparent" />
                    ) : null}
                    <span>Confirmar</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={isBusy}
                    className="rounded-full px-4 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </>
              )}

              {status === 'confirmed' && (
                <>
                  <button
                    type="button"
                    onClick={onComplete}
                    disabled={isBusy}
                    className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {isBusy ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-on-accent border-t-transparent" />
                    ) : null}
                    <span>Completar</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCancel}
                    disabled={isBusy}
                    className="rounded-full px-4 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
