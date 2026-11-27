import { Plus, Users, Trophy } from 'lucide-react'
import type { AdminRaffle, RaffleAdminFilter } from '@/types'

interface RaffleSidebarProps {
  raffles: AdminRaffle[]
  selectedId: string | null
  onSelect: (id: string) => void
  onOpenCreate: () => void
  filter: RaffleAdminFilter
  onFilterChange: (f: RaffleAdminFilter) => void
  isLoading?: boolean
}

function formatShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return ''
    return d.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export function RaffleSidebar({
  raffles,
  selectedId,
  onSelect,
  onOpenCreate,
  filter,
  onFilterChange,
  isLoading = false,
}: RaffleSidebarProps) {
  const filters: { id: RaffleAdminFilter; label: string }[] = [
    { id: 'pending', label: 'Pendientes' },
    { id: 'completed', label: 'Finalizados' },
    { id: 'test', label: 'Prueba' },
    { id: 'all', label: 'Todos' },
  ]

  return (
    <aside className="space-y-4">
      {/* Botón primario Crear */}
      <button
        type="button"
        onClick={onOpenCreate}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gold px-4 py-3 text-sm font-bold text-on-accent shadow-lg shadow-gold/30 transition hover:brightness-110 active:scale-98"
      >
        <Plus size={18} />
        Nuevo sorteo
      </button>

      {/* Selector móvil (select) */}
      <div className="block lg:hidden">
        <label className="mb-1 block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          Seleccionar sorteo:
        </label>
        <select
          value={selectedId || ''}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
        >
          {raffles.map((r) => (
            <option key={r._id} value={r._id}>
              {r.isTest ? '[PRUEBA] ' : ''}
              {r.prize?.name} · ({r.status})
            </option>
          ))}
          {raffles.length === 0 && (
            <option value="" disabled>
              No hay sorteos en este filtro
            </option>
          )}
        </select>
      </div>

      {/* Filtros */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onFilterChange(f.id)}
            className={`flex-1 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
              filter === f.id
                ? 'bg-gold text-on-accent shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista de sorteos (Desktop) */}
      <div className="hidden space-y-2.5 lg:block">
        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-[var(--bg-secondary)]"
              />
            ))}
          </div>
        ) : raffles.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 text-center text-xs text-[var(--text-muted)]">
            No hay sorteos para mostrar en este filtro.
          </div>
        ) : (
          raffles.map((r) => {
            const isSelected = r._id === selectedId
            return (
              <button
                key={r._id}
                type="button"
                onClick={() => onSelect(r._id)}
                className={`w-full text-left rounded-2xl border p-3.5 transition ${
                  isSelected
                    ? 'border-gold bg-gold/10 shadow-md shadow-gold/10'
                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-gold/50 hover:bg-[var(--bg-secondary)]/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-sm text-[var(--text-primary)] line-clamp-1">
                    {r.prize?.name}
                  </h4>
                  {r.isTest && (
                    <span className="shrink-0 rounded-full border border-purple-500/40 bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-400">
                      Prueba
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {r.status === 'cancelled' ? (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                      Cancelado
                    </span>
                  ) : r.status === 'completed' ? (
                    <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-400">
                      Finalizado
                    </span>
                  ) : r.phase === 'ready' ? (
                    <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-400">
                      Listo
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                      Programado
                    </span>
                  )}

                  {r.raffleDate && (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatShortDate(r.raffleDate)}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-color)]/50 pt-2 text-[11px] text-[var(--text-muted)]">
                  <span className="flex items-center gap-1">
                    <Users size={12} className="text-gold/80" />
                    {r.participantCount || 0} part.
                  </span>

                  {r.status === 'completed' && r.winner && (
                    <span className="flex items-center gap-1 font-medium text-[var(--gold-text)] truncate max-w-[120px]">
                      <Trophy size={12} />
                      {r.winner.name}
                    </span>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
