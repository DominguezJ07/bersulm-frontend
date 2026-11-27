import { Trophy, CheckCircle2, XCircle } from 'lucide-react'
import type { ClientRafflesDetail } from '@/types/adminUsers'
import { formatLongDate } from '@/lib/dates'

interface ClientRafflesProps {
  raffles: ClientRafflesDetail
}

export function ClientRaffles({ raffles }: ClientRafflesProps) {
  const inRoster = Boolean(raffles?.inRoster)
  const wins = raffles?.wins || []

  return (
    <div className="space-y-4">
      {/* 1. Tarjeta de estado en el sorteo (Roster) */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Estado en el sorteo mensual
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              inRoster
                ? 'border-green-500/30 bg-green-500/10 text-green-400'
                : 'border-zinc-500/30 bg-zinc-500/10 text-zinc-400'
            }`}
          >
            {inRoster ? (
              <>
                <CheckCircle2 size={12} />
                En la lista
              </>
            ) : (
              <>
                <XCircle size={12} />
                No está en la lista
              </>
            )}
          </span>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          {inRoster
            ? 'El cliente forma parte de la lista oficial de participantes para el giro de la ruleta.'
            : 'El cliente no se encuentra actualmente en la lista de participantes de la ruleta.'}
        </p>
      </div>

      {/* 2. Sorteos ganados */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Sorteos ganados ({wins.length})
          </h3>
        </div>

        {wins.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-xs text-[var(--text-muted)] space-y-1.5">
            <Trophy size={32} className="mx-auto text-gold/30" />
            <p className="font-semibold text-sm text-[var(--text-secondary)]">
              Sin sorteos ganados
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              El cliente aún no ha obtenido premios en los sorteos mensuales.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {wins.map((won, idx) => (
              <div
                key={won.raffleId || idx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-[var(--bg-secondary)] p-4 shadow-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold/40 bg-gold/15 text-gold">
                    <Trophy size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-xs text-[var(--text-primary)] truncate">
                      {won.prizeName}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Ganado el {formatLongDate(won.spunAt)}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 text-[10px] font-bold text-gold">
                  Ganador
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
