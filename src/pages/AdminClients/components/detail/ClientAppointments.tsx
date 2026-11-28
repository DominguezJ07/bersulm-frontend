import { Calendar, Clock, Scissors } from 'lucide-react'
import type { ClientAppointmentDetail } from '@/types/adminUsers'
import { formatLongDate } from '@/lib/dates'

interface ClientAppointmentsProps {
  appointments: ClientAppointmentDetail[]
}

const STATUS_MAP: Record<
  string,
  { label: string; className: string }
> = {
  pending: {
    label: 'Pendiente',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  confirmed: {
    label: 'Confirmada',
    className: 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  },
  completed: {
    label: 'Completada',
    className: 'border-green-500/30 bg-green-500/10 text-green-400',
  },
  cancelled: {
    label: 'Cancelada',
    className: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
}

export function ClientAppointments({ appointments }: ClientAppointmentsProps) {
  if (!appointments || appointments.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-xs text-[var(--text-muted)]">
        <Calendar size={32} className="mx-auto mb-2 text-gold/30" />
        Sin citas registradas
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {appointments.map((appt) => {
        const statusConfig =
          STATUS_MAP[appt.status] || {
            label: appt.status,
            className: 'border-gray-500/30 bg-gray-500/10 text-gray-400',
          }

        const isBirthdayDiscount = appt.discountReason === 'birthday'

        return (
          <div
            key={appt._id}
            className="flex min-w-0 flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 shadow-sm transition hover:border-gold/30"
          >
            {/* Izquierda: Fecha, hora, servicio */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex min-w-0 items-center gap-2 flex-wrap wrap-anywhere">
                <span className="font-semibold text-xs text-[var(--text-primary)]">
                  {formatLongDate(appt.date, '', { weekday: 'long' })}
                </span>
                <span className="flex items-center gap-1 whitespace-nowrap text-[11px] text-[var(--text-muted)]">
                  <Clock size={11} className="text-gold/80 shrink-0" />
                  {appt.time}
                </span>
                {isBirthdayDiscount && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-pink-500/30 bg-pink-500/10 px-2 py-0.2 text-[10px] font-semibold text-pink-400">
                    🎂 Cumpleaños
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <Scissors size={12} className="text-gold shrink-0" />
                <span className="font-medium truncate">{appt.serviceName}</span>
              </div>
            </div>

            {/* Derecha: Precio y Chip de estado */}
            <div className="flex min-w-0 flex-wrap items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-color)] shrink-0">
              <span className="font-bold text-xs tabular-nums text-[var(--text-primary)]">
                ${Math.round(appt.totalPrice || 0).toLocaleString('es-CO')}
              </span>
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusConfig.className}`}
              >
                {statusConfig.label}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
