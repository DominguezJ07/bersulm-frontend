import { getApiErrorMessage } from '@/lib/apiError'
import { History, PlusCircle, MinusCircle, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react'
import type { LeagueEntriesResponse } from '@/types/league'
import { formatShortDate } from '@/lib/dates'

interface MyPointsHistoryProps {
  entriesData?: LeagueEntriesResponse
  isLoading?: boolean
  error?: unknown
  onRetry?: () => void
  page: number
  onPageChange: (newPage: number) => void
}

export function MyPointsHistory({
  entriesData,
  isLoading,
  error,
  onRetry,
  page,
  onPageChange,
}: MyPointsHistoryProps) {
  const entries = entriesData?.entries ?? []
  const totalPages = entriesData?.totalPages ?? 1
  const hasMore = Boolean(entriesData?.hasMore || page < totalPages)

  return (
    <section aria-labelledby="history-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History size={20} className="text-gold" />
          <h2 id="history-heading" className="text-xl font-bold text-[var(--text-primary)]">
            Mis movimientos
          </h2>
        </div>
        {entries.length > 0 && (
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Historial de puntos
          </span>
        )}
      </div>

      <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3 animate-pulse">
                <div className="space-y-1">
                  <div className="h-3.5 w-36 rounded bg-[var(--bg-tertiary)]" />
                  <div className="h-2.5 w-20 rounded bg-[var(--bg-tertiary)]" />
                </div>
                <div className="h-4 w-12 rounded bg-[var(--bg-tertiary)]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center space-y-2">
            <p role="alert" className="text-xs text-red-300">
              {getApiErrorMessage(error, 'No se pudo cargar el historial de movimientos.')}
            </p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-400/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-400/30 transition"
              >
                <RotateCw size={13} />
                <span>Reintentar</span>
              </button>
            )}
          </div>
        ) : entries.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Aún no tienes movimientos registrados este mes.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {entries.map((entry) => {
              const isPositive = entry.points > 0
              const isNegative = entry.points < 0

              return (
                <div
                  key={entry._id}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 hover:bg-[var(--bg-primary)]/40 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        isPositive
                          ? 'border-green-500/30 bg-green-500/10 text-green-400'
                          : isNegative
                          ? 'border-red-500/30 bg-red-500/10 text-red-400'
                          : 'border-zinc-500/30 bg-zinc-500/10 text-zinc-400'
                      }`}
                    >
                      {isPositive ? (
                        <PlusCircle size={16} />
                      ) : (
                        <MinusCircle size={16} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                        {entry.label}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span>{formatShortDate(entry.createdAt)}</span>
                        {entry.reason && (
                          <>
                            <span>·</span>
                            <span className="truncate">{entry.reason}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-xs sm:text-sm font-extrabold tabular-nums ${
                        isPositive
                          ? 'text-green-400'
                          : isNegative
                          ? 'text-red-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {isPositive ? `+${entry.points}` : entry.points} pts
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[var(--border-color)] p-3 px-4 sm:px-6 text-xs">
            <span className="text-[var(--text-muted)]">
              Página <strong className="text-[var(--text-primary)]">{page}</strong> de{' '}
              <strong className="text-[var(--text-primary)]">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1 || isLoading}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-gold hover:text-gold transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={13} />
                <span>Anterior</span>
              </button>

              <button
                type="button"
                onClick={() => onPageChange(page + 1)}
                disabled={!hasMore || page >= totalPages || isLoading}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-gold hover:text-gold transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Ver más</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

