import { Award, RotateCw, Trophy } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiError'
import type { LeagueLastSeason } from '@/types/league'

interface LastWinnersProps {
  lastSeason?: LeagueLastSeason | null
  isLoading?: boolean
  error?: Error | null
  onRetry?: () => void
}

function getSeasonLabel(seasonStr?: string): string {
  if (!seasonStr) return 'la temporada anterior'
  const [year, month] = seasonStr.split('-').map(Number)
  if (!year || !month) return 'la temporada anterior'
  const date = new Date(year, month - 1, 1)
  const monthName = date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

export function LastWinners({ lastSeason, isLoading, error, onRetry }: LastWinnersProps) {
  if (isLoading) {
    return (
      <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 space-y-4 animate-pulse">
        <div className="h-5 w-48 rounded bg-[var(--bg-tertiary)]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      </div>
    )
  }

  const winners = lastSeason?.winners?.slice(0, 3) ?? []
  if (!error && winners.length === 0) return null

  const seasonLabel = getSeasonLabel(lastSeason?.season)

  return (
    <section aria-labelledby="last-winners-heading" className="space-y-4">
      <div className="flex items-center gap-2">
        <Trophy size={20} className="text-gold" />
        <h2 id="last-winners-heading" className="text-xl font-bold text-[var(--text-primary)]">
          Ganadores de {seasonLabel}
        </h2>
      </div>

      {error ? (
        <div className="space-y-2 rounded-3xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p role="alert" className="text-xs text-red-300">
            {getApiErrorMessage(error, 'No se pudieron cargar los ganadores de la temporada anterior.')}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-400/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              <RotateCw size={13} aria-hidden="true" />
              Reintentar
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {winners.map((winner) => {
            const medal =
              winner.position === 1 ? '🥇' : winner.position === 2 ? '🥈' : '🥉'
            const prize = lastSeason?.prizes?.find(
              (p) => p.position === winner.position
            )

            return (
              <div
                key={winner.position}
                className={`min-w-0 rounded-2xl border p-3 sm:p-4 shadow-sm transition ${
                  winner.position === 1
                    ? 'border-gold/40 bg-gold/10'
                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-2xl" role="img" aria-label={`Puesto ${winner.position}`}>
                    {medal}
                  </span>
                  <span className="text-xs font-bold tabular-nums text-gold">
                    {winner.points.toLocaleString('es-CO')} pts
                  </span>
                </div>

                <div className="mt-2 space-y-0.5">
                  <h3 className="font-bold text-sm text-[var(--text-primary)] truncate">
                    {winner.displayName}
                  </h3>
                  {winner.memberCode && (
                    <span className="font-mono text-xs font-bold text-[var(--gold-text)] block">
                      {winner.memberCode}
                    </span>
                  )}
                  {prize && (
                    <div className="mt-2 pt-2 border-t border-[var(--border-color)] flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                      <Award size={12} className="text-gold shrink-0" />
                      <span className="truncate">{prize.title}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

