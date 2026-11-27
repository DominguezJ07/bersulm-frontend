import { useState } from 'react'
import {
  Scissors,
  ShoppingBag,
  Sliders,
  Sparkles,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  User,
  RotateCw,
  X,
} from 'lucide-react'
import { useLeagueEntries } from '../hooks/useLeagueEntries'
import type { AdminLeagueEntry } from '@/types/league'

interface EntriesTabProps {
  season: string
}

function getSourceMeta(source: string) {
  switch (source) {
    case 'appointment':
      return {
        label: 'Cita',
        icon: Scissors,
        color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      }
    case 'product':
      return {
        label: 'Producto',
        icon: ShoppingBag,
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      }
    case 'manual':
    default:
      return {
        label: 'Manual',
        icon: Sliders,
        color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      }
  }
}

function formatEntryDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

export function EntriesTab({ season }: EntriesTabProps) {
  const [filterUserId, setFilterUserId] = useState<string | undefined>(undefined)

  const {
    entries,
    pagination,
    isLoading,
    isFetching,
    page,
    setPage,
    revertEntry,
    isReverting,
  } = useLeagueEntries(season, filterUserId)

  const handleRevert = async (entry: AdminLeagueEntry) => {
    const ok = window.confirm(
      `¿Deseas revertir el movimiento de ${entry.points > 0 ? `+${entry.points}` : entry.points} pts para ${entry.userName}? Se restarán estos puntos de su saldo mensual.`
    )
    if (!ok) return
    await revertEntry(entry._id)
  }

  return (
    <div className="space-y-4">
      {/* Encabezado de movimientos */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Registro de movimientos
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Auditoría de todos los puntos otorgados por citas, compras y ajustes manuales.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
          {isFetching ? (
            <span className="text-gold animate-pulse">Actualizando...</span>
          ) : (
            <span>{pagination.total} movimiento{pagination.total === 1 ? '' : 's'}</span>
          )}
        </div>
      </div>

      {/* Tabla (lg) */}
      <div className="hidden lg:block rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-color)] bg-[var(--bg-primary)]/40 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="py-3.5 pl-6 pr-3">Cliente</th>
              <th className="py-3.5 px-4 text-center">Puntos</th>
              <th className="py-3.5 px-4">Origen</th>
              <th className="py-3.5 px-4">Motivo / Detalle</th>
              <th className="py-3.5 px-4">Registrado por</th>
              <th className="py-3.5 px-4">Fecha</th>
              <th className="py-3.5 pl-4 pr-6 text-right">Acción</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-color)]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="py-4 pl-6 pr-3"><div className="h-5 w-32 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-16 mx-auto rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-24 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-40 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-24 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 px-4"><div className="h-5 w-28 rounded bg-[var(--bg-tertiary)]" /></td>
                  <td className="py-4 pl-4 pr-6 text-right"><div className="h-7 w-20 ml-auto rounded bg-[var(--bg-tertiary)]" /></td>
                </tr>
              ))
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-[var(--text-muted)]">
                  No hay movimientos registrados en esta temporada.
                </td>
              </tr>
            ) : (
              entries.map((entry) => {
                const isReverted = Boolean(entry.revertedBy)
                const isPositive = entry.points > 0
                const sourceMeta = getSourceMeta(entry.source)
                const SourceIcon = sourceMeta.icon

                return (
                  <tr
                    key={entry._id}
                    className={`hover:bg-[var(--bg-primary)]/50 transition ${
                      isReverted ? 'opacity-50 line-through' : ''
                    }`}
                  >
                    <td className="py-3.5 pl-6 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-primary)]">
                          {entry.userName}
                        </span>
                        {entry.memberCode && (
                          <span className="font-mono text-xs text-gold">
                            {entry.memberCode}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex items-center font-extrabold text-sm ${
                          isPositive ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {isPositive ? `+${entry.points}` : entry.points} pts
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sourceMeta.color}`}
                      >
                        <SourceIcon size={12} />
                        <span>{sourceMeta.label}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                      <p className="font-medium text-[var(--text-primary)]">{entry.label}</p>
                      {entry.reason && (
                        <p className="text-[11px] text-[var(--text-muted)]">{entry.reason}</p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--text-muted)]">
                      {entry.createdByName || 'Sistema'}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--text-muted)]">
                      {formatEntryDate(entry.createdAt)}
                    </td>

                    <td className="py-3.5 pl-4 pr-6 text-right">
                      {isReverted ? (
                        <span className="rounded-full bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
                          Revertido
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRevert(entry)}
                          disabled={isReverting}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-red-400 hover:text-red-400 transition"
                        >
                          <RotateCcw size={12} />
                          <span>Revertir</span>
                        </button>
                      )}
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
              className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-2 animate-pulse"
            >
              <div className="h-5 w-32 rounded bg-[var(--bg-tertiary)]" />
              <div className="h-4 w-48 rounded bg-[var(--bg-tertiary)]" />
            </div>
          ))
        ) : entries.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-muted)]">
            No hay movimientos registrados en esta temporada.
          </div>
        ) : (
          entries.map((entry) => {
            const isReverted = Boolean(entry.revertedBy)
            const isPositive = entry.points > 0
            const sourceMeta = getSourceMeta(entry.source)
            const SourceIcon = sourceMeta.icon

            return (
              <div
                key={entry._id}
                className={`rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3 shadow-sm ${
                  isReverted ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-primary)]">
                        {entry.userName}
                      </span>
                      {entry.memberCode && (
                        <span className="font-mono text-xs text-gold">
                          {entry.memberCode}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatEntryDate(entry.createdAt)} · por {entry.createdByName || 'Sistema'}
                    </span>
                  </div>

                  <span
                    className={`font-extrabold text-sm shrink-0 ${
                      isPositive ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isPositive ? `+${entry.points}` : entry.points} pts
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-color)] pt-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${sourceMeta.color}`}
                    >
                      <SourceIcon size={11} />
                      <span>{sourceMeta.label}</span>
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] truncate max-w-[160px]">
                      {entry.label}
                    </span>
                  </div>

                  {isReverted ? (
                    <span className="rounded-full bg-red-500/10 border border-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
                      Revertido
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevert(entry)}
                      disabled={isReverting}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-red-400 hover:text-red-400 transition"
                    >
                      <RotateCcw size={11} />
                      <span>Revertir</span>
                    </button>
                  )}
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

