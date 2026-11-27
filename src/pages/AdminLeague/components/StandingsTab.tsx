import { Search, Plus, Trophy, ChevronLeft, ChevronRight, User, Phone, Calendar } from 'lucide-react'
import { useLeagueStandings } from '../hooks/useLeagueStandings'
import type { PreselectedClient } from './AddPointsDialog'
import { formatShortDate } from '@/lib/dates'

interface StandingsTabProps {
  season: string
  onOpenAddPoints: (client: PreselectedClient) => void
}

function formatLastPointDate(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return '-'
    return d.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return '-'
  }
}

export function StandingsTab({ season, onOpenAddPoints }: StandingsTabProps) {
  const {
    standings,
    pagination,
    isLoading,
    isFetching,
    q,
    setQ,
    page,
    setPage,
  } = useLeagueStandings(season)

  return (
    <div className="space-y-4">
      {/* Barra de búsqueda y conteo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por cliente, código BS o teléfono..."
            className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none transition shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
          {isFetching ? (
            <span className="text-gold animate-pulse">Actualizando...</span>
          ) : (
            <span>
              {pagination.total} cliente{pagination.total === 1 ? '' : 's'} en la clasificación
            </span>
          )}
        </div>
      </div>

      {/* Vista de tabla (Escritorio lg) */}
      <div className="hidden lg:block rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-color)] bg-[var(--bg-primary)]/40 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="py-3.5 pl-6 pr-3">Pos</th>
              <th className="py-3.5 px-4">Cliente</th>
              <th className="py-3.5 px-4">Código BS</th>
              <th className="py-3.5 px-4">Teléfono</th>
              <th className="py-3.5 px-4 text-right">Puntos</th>
              <th className="py-3.5 px-4 text-center">Último punto</th>
              <th className="py-3.5 pl-4 pr-6 text-right">Acción</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-color)]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="py-4 pl-6 pr-3"><div className="h-6 w-8 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-36 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-20 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-24 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4 text-right"><div className="h-6 w-16 ml-auto rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-28 mx-auto rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 pl-4 pr-6 text-right"><div className="h-8 w-24 ml-auto rounded-full bg-[var(--bg-tertiary)]" /></td>
                </tr>
              ))
            ) : standings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-[var(--text-muted)]">
                  No se encontraron clientes para esta temporada o búsqueda.
                </td>
              </tr>
            ) : (
              standings.map((item) => {
                const medal =
                  item.position === 1 ? '🥇' : item.position === 2 ? '🥈' : item.position === 3 ? '🥉' : null
                return (
                  <tr
                    key={item.userId}
                    className="hover:bg-[var(--bg-primary)]/50 transition duration-150"
                  >
                    <td className="py-3.5 pl-6 pr-3 font-bold text-sm">
                      {medal ? (
                        <span className="text-xl leading-none">{medal}</span>
                      ) : (
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          #{item.position}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[var(--text-primary)]">
                        {item.name}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {item.memberCode ? (
                        <span className="rounded-md border border-gold/30 bg-gold/10 px-2 py-0.5 font-mono text-xs font-bold text-gold">
                          {item.memberCode}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                      {item.phone || '-'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-extrabold text-base text-[var(--gold-text)] tabular-nums">
                      {item.points.toLocaleString('es-CO')}
                    </td>

                    <td className="py-3.5 px-4 text-center text-xs text-[var(--text-muted)]">
                      {formatLastPointDate(item.lastPointAt)}
                    </td>

                    <td className="py-3.5 pl-4 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAddPoints({
                            userId: item.userId,
                            name: item.name,
                            memberCode: item.memberCode,
                            phone: item.phone,
                            currentPoints: item.points,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-xs font-bold text-gold transition hover:bg-gold hover:text-on-accent active:scale-95"
                      >
                        <Plus size={14} />
                        <span>Puntos</span>
                      </button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Vista de tarjetas (Móvil lg:hidden) */}
      <div className="lg:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3 animate-pulse"
            >
              <div className="h-5 w-32 rounded bg-[var(--bg-tertiary)]" />
              <div className="h-4 w-48 rounded bg-[var(--bg-tertiary)]" />
            </div>
          ))
        ) : standings.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-muted)]">
            No se encontraron clientes para esta temporada o búsqueda.
          </div>
        ) : (
          standings.map((item) => {
            const medal =
              item.position === 1 ? '🥇' : item.position === 2 ? '🥈' : item.position === 3 ? '🥉' : null
            return (
              <div
                key={item.userId}
                className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold font-bold">
                      {medal ? (
                        <span className="text-xl">{medal}</span>
                      ) : (
                        <span className="font-mono text-sm">#{item.position}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--text-primary)]">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {item.memberCode && (
                          <span className="font-mono text-xs font-bold text-gold">
                            {item.memberCode}
                          </span>
                        )}
                        {item.phone && (
                          <span className="text-xs text-[var(--text-muted)]">
                            {item.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-lg font-extrabold text-[var(--gold-text)] tabular-nums">
                      {item.points.toLocaleString('es-CO')}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      puntos
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs">
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Último punto: {formatLastPointDate(item.lastPointAt)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onOpenAddPoints({
                        userId: item.userId,
                        name: item.name,
                        memberCode: item.memberCode,
                        phone: item.phone,
                        currentPoints: item.points,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold transition hover:bg-gold hover:text-on-accent active:scale-95"
                  >
                    <Plus size={13} />
                    <span>+ Puntos</span>
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Paginación */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[var(--text-muted)]">
            Página {pagination.page} de {pagination.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(page + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

