import { Trophy, Users, Calendar, Gift } from 'lucide-react'
import type { RaffleHistoryItem, RaffleHistoryResponse } from '@/types'

interface RaffleHistoryListProps {
  items?: RaffleHistoryItem[]
  history?: RaffleHistoryResponse | null
  isLoading?: boolean
}

function formatRaffleHistoryDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    const formatted = d.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    return formatted.charAt(0).toUpperCase() + formatted.slice(1)
  } catch {
    return dateStr
  }
}

export function RaffleHistoryList({ items, history, isLoading }: RaffleHistoryListProps) {
  const raffles = items ?? history?.raffles ?? []

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <Trophy className="h-5 w-5 text-gold" />
        <h2 className="text-xl font-bold uppercase tracking-[0.2em] text-[var(--gold-text)] sm:text-2xl">
          Sorteos anteriores
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
          ))}
        </div>
      ) : raffles.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-muted)]">
          Aún no hay sorteos realizados
        </div>
      ) : (
        <div className="space-y-3">
          {raffles.map((item) => (
            <article
              key={item.raffleId}
              className="flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 transition-all hover:border-gold/40 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="flex items-center gap-4">
                {item.prizeImage ? (
                  <img
                    src={item.prizeImage}
                    alt={item.prizeName}
                    className="h-12 w-12 rounded-xl object-cover border border-gold/20 shrink-0"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold border border-gold/20">
                    <Gift size={20} />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)] sm:text-lg">
                    {item.prizeName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)] sm:text-sm">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} className="text-gold/70" />
                      {formatRaffleHistoryDate(item.raffleDate || item.spunAt)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-medium text-[var(--gold-text)]">
                      <Trophy size={14} />
                      {item.winnerDisplayName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)]/60 pt-3 text-xs text-[var(--text-muted)] sm:border-t-0 sm:pt-0 sm:text-sm">
                <span className="flex items-center gap-1.5 rounded-full bg-[var(--bg-primary)] px-3 py-1 font-medium">
                  <Users size={14} className="text-gold" />
                  {item.participantCount} {item.participantCount === 1 ? 'participante' : 'participantes'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
