interface RecentAppointmentItem {
  _id?: string
  id?: string
  status?: string
  date?: string
  time?: string
  serviceName?: string
  service?: { name?: string } | string | null
}

interface RecentAppointmentsProps {
  appointments: RecentAppointmentItem[]
  isLoading: boolean
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
}

const statusClasses: Record<string, string> = {
  pending: 'bg-amber-400/15 text-amber-400',
  confirmed: 'bg-blue-400/15 text-blue-400',
  completed: 'bg-green-400/15 text-green-400',
  cancelled: 'bg-red-400/15 text-red-400',
}

function getServiceName(a: RecentAppointmentItem): string {
  if (a.serviceName) return a.serviceName
  if (typeof a.service === 'string' && a.service.trim() !== '') return a.service
  if (a.service && typeof a.service === 'object' && a.service.name) return a.service.name
  return 'Servicio'
}

export function RecentAppointments({
  appointments,
  isLoading,
}: RecentAppointmentsProps) {
  if (isLoading) {
    return (
      <>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-16 animate-pulse bg-[var(--bg-tertiary)]/40"
          />
        ))}
      </>
    )
  }

  if (!appointments || appointments.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-[var(--text-secondary)]">
        Aún no tienes reservas
      </div>
    )
  }

  return (
    <>
      {appointments.slice(0, 3).map((a, idx) => {
        const key = a._id || a.id || idx
        const svcName = getServiceName(a)
        const statusKey = a.status || 'pending'
        const label = statusLabels[statusKey] || statusKey
        const badgeClass =
          statusClasses[statusKey] ||
          'bg-[var(--bg-tertiary)] text-[var(--text-muted)]'

        let day = '--'
        let month = ''
        if (a.date && a.date.length >= 10) {
          const y = Number(a.date.slice(0, 4))
          const m = Number(a.date.slice(5, 7))
          const d = Number(a.date.slice(8, 10))
          const dateObj = new Date(y, m - 1, d)
          if (!isNaN(dateObj.getTime())) {
            day = String(d)
            month = dateObj
              .toLocaleDateString('es-CO', { month: 'short' })
              .replace('.', '')
          }
        }

        return (
          <div
            key={key}
            className="flex min-w-0 items-center gap-2 px-3 sm:gap-4 py-3.5 sm:px-5"
          >
            {/* Bloque fecha */}
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-gold/10">
              <span className="text-base font-bold leading-none text-gold">
                {day}
              </span>
              <span className="mt-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                {month}
              </span>
            </div>

            {/* Centro: nombre y hora */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-[var(--text-primary)]">
                {svcName}
              </p>
              {a.time && (
                <p className="whitespace-nowrap text-xs text-[var(--text-muted)]">{a.time}</p>
              )}
            </div>

            {/* Derecha: chip de estado */}
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClass}`}
            >
              {label}
            </span>
          </div>
        )
      })}
    </>
  )
}
