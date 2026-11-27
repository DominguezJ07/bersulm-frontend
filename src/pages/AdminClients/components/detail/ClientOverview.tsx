import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  DollarSign,
  Clock,
  Calendar,
  CalendarClock,
} from 'lucide-react'
import type { ClientDetailStats } from '@/types/adminUsers'
import { formatShortDate } from '@/lib/dates'
import { formatNextAppointment } from '../../utils/formatNextAppointment'

interface ClientOverviewProps {
  stats: ClientDetailStats
}

export function ClientOverview({ stats }: ClientOverviewProps) {
  const nextAppt = formatNextAppointment(stats.nextAppointment)

  const cards = [
    {
      title: 'Citas totales',
      value: stats.appointmentsTotal,
      icon: CalendarDays,
      color: 'text-gold',
      bg: 'bg-gold/15 border-gold/30',
    },
    {
      title: 'Completadas',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'text-green-400',
      bg: 'bg-green-500/15 border-green-500/30',
    },
    {
      title: 'Canceladas',
      value: stats.cancelled,
      icon: XCircle,
      color: 'text-red-400',
      bg: 'bg-red-500/15 border-red-500/30',
    },
    {
      title: 'Total gastado',
      value: `$${Math.round(stats.totalSpent || 0).toLocaleString('es-CO')}`,
      icon: DollarSign,
      color: 'text-gold',
      bg: 'bg-gold/15 border-gold/30',
      isString: true,
    },
    {
      title: 'Última visita',
      value: formatShortDate(stats.lastVisitDate),
      icon: Clock,
      color: 'text-blue-400',
      bg: 'bg-blue-400/15 border-blue-400/30',
      isString: true,
    },
    {
      title: 'Próxima cita',
      value: nextAppt ? nextAppt.text : 'Sin cita',
      icon: nextAppt?.isTodayOrTomorrow ? CalendarClock : Calendar,
      color: nextAppt?.isTodayOrTomorrow ? 'text-gold' : 'text-purple-400',
      bg: nextAppt?.isTodayOrTomorrow
        ? 'bg-[var(--accent-glow-soft)] border-gold/30'
        : 'bg-purple-400/15 border-purple-400/30',
      isString: true,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {cards.map((card, i) => {
        const Icon = card.icon
        return (
          <div
            key={i}
            className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 shadow-sm transition hover:border-gold/30"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {card.title}
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl border ${card.bg} ${card.color}`}
              >
                <Icon size={16} />
              </div>
            </div>

            <div className="mt-2.5">
              <span
                className={`font-bold text-[var(--text-primary)] truncate block ${
                  card.isString ? 'text-sm sm:text-base' : 'text-2xl tabular-nums'
                }`}
                title={String(card.value)}
              >
                {card.value}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
