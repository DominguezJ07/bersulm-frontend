import { Users, UserPlus, Activity, Ban, Sparkles, Loader2 } from 'lucide-react'
import type { AdminClientsSummary } from '@/types/adminUsers'

interface ClientsSummaryProps {
  summary?: AdminClientsSummary
  isLoading?: boolean
  onBackfill: () => void
  isBackfilling?: boolean
}

export function ClientsSummary({
  summary,
  isLoading,
  onBackfill,
  isBackfilling,
}: ClientsSummaryProps) {
  const cards = [
    {
      title: 'Total clientes',
      value: summary?.totalClients ?? 0,
      icon: Users,
      color: 'text-gold',
      bg: 'bg-gold/15 border-gold/30',
    },
    {
      title: 'Nuevos este mes',
      value: summary?.newThisMonth ?? 0,
      icon: UserPlus,
      color: 'text-blue-400',
      bg: 'bg-blue-400/15 border-blue-400/30',
    },
    {
      title: 'Activos 90 días',
      value: summary?.activeLast90Days ?? 0,
      icon: Activity,
      color: 'text-green-400',
      bg: 'bg-green-400/15 border-green-400/30',
    },
    {
      title: 'Bloqueados',
      value: summary?.blocked ?? 0,
      icon: Ban,
      color: 'text-red-400',
      bg: 'bg-red-400/15 border-red-400/30',
    },
  ]

  const missingCodes = summary?.missingCodes ?? 0

  return (
    <div className="space-y-4">
      {/* Tarjetas resumen */}
      <div className="grid grid-cols-2 gap-3 max-sm:gap-2 sm:gap-4 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon
          return (
            <div
              key={idx}
              className="mobile-card rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5 shadow-sm transition hover:border-gold/30"
            >
              <div className="flex max-sm:min-w-0 items-center justify-between max-sm:gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {card.title}
                </span>
                <div
                  className={`flex h-10 w-10 max-sm:size-8 max-sm:shrink-0 items-center justify-center rounded-2xl border ${card.bg} ${card.color}`}
                >
                  <Icon size={18} />
                </div>
              </div>

              <div className="mt-3">
                {isLoading ? (
                  <div className="h-8 w-16 animate-pulse rounded bg-[var(--bg-tertiary)]" />
                ) : (
                  <span className="text-2xl max-sm:text-[22px] font-bold tabular-nums text-[var(--text-primary)] sm:text-3xl">
                    {card.value.toLocaleString('es-CO')}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Banner de códigos pendientes */}
      {missingCodes > 0 && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                {missingCodes} {missingCodes === 1 ? 'cliente sin código' : 'clientes sin código'}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Asigna el código BSxxx a los clientes que se registraron previamente.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackfill}
            disabled={isBackfilling}
            className="inline-flex items-center gap-1.5 self-end sm:self-auto rounded-xl border border-amber-400/40 bg-amber-400/20 px-3.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBackfilling ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Asignando…</span>
              </>
            ) : (
              <span>Asignar códigos pendientes</span>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
