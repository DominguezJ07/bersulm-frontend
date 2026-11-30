import { AlertCircle, CalendarDays, CheckCircle, TrendingUp } from 'lucide-react'

interface AgendaStatsProps {
  stats?: {
    today?: number
    thisMonth?: number
    total?: number
    byStatus?: {
      pending?: number
      confirmed?: number
      completed?: number
      cancelled?: number
    }
  }
  isLoading: boolean
  onPick: (filter: { date?: 'today' | null; status?: string }) => void
}

export function AgendaStats({ stats, isLoading, onPick }: AgendaStatsProps) {
  const cards = [
    {
      key: 'today',
      label: 'Hoy',
      value: stats?.today ?? 0,
      icon: CalendarDays,
      iconClasses: 'bg-gold/10 text-gold',
      filter: { date: 'today' as const, status: 'all' },
    },
    {
      key: 'pending',
      label: 'Por confirmar',
      value: stats?.byStatus?.pending ?? 0,
      icon: AlertCircle,
      iconClasses: 'bg-amber-400/10 text-amber-400',
      filter: { date: null, status: 'pending' },
    },
    {
      key: 'confirmed',
      label: 'Confirmadas',
      value: stats?.byStatus?.confirmed ?? 0,
      icon: CheckCircle,
      iconClasses: 'bg-blue-400/10 text-blue-400',
      filter: { date: null, status: 'confirmed' },
    },
    {
      key: 'thisMonth',
      label: 'Este mes',
      value: stats?.thisMonth ?? 0,
      icon: TrendingUp,
      iconClasses: 'bg-gold/10 text-gold',
      filter: { date: null, status: 'all' },
    },
  ]

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 max-sm:gap-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="mobile-card animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4"
          >
            <div className="h-9 w-9 rounded-xl bg-[var(--bg-tertiary)]" />
            <div className="mt-3 h-7 w-16 rounded bg-[var(--bg-tertiary)]" />
            <div className="mt-1 h-3 w-20 rounded bg-[var(--bg-tertiary)]" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 max-sm:gap-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onPick(card.filter)}
            className="mobile-card rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-left transition hover:border-gold/50 cursor-pointer"
          >
            <div
              className={`flex h-9 w-9 max-sm:size-8 items-center justify-center rounded-xl ${card.iconClasses}`}
            >
              <Icon size={18} />
            </div>
            <p className="mt-3 text-2xl max-sm:mt-2 max-sm:text-[22px] font-bold tabular-nums text-[var(--text-primary)]">
              {card.value}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{card.label}</p>
          </button>
        )
      })}
    </div>
  )
}
