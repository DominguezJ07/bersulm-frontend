import { Award, Check, Gift, Scissors, Sparkles } from 'lucide-react'
import type { ClientLoyaltyDetail } from '@/types/adminUsers'
import { LOYALTY_TARGET } from '@/types/adminUsers'
import { formatShortDate } from '@/lib/dates'

interface ClientLoyaltyProps {
  loyalty: ClientLoyaltyDetail | null
}

export function ClientLoyalty({ loyalty }: ClientLoyaltyProps) {
  if (!loyalty) {
    return (
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-xs text-[var(--text-muted)] space-y-2">
        <Award size={36} className="mx-auto text-gold/30" />
        <p className="font-semibold text-sm text-[var(--text-secondary)]">
          Aún no tiene tarjeta de fidelidad
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Este cliente no ha iniciado un ciclo de fidelización todavía.
        </p>
      </div>
    )
  }

  const visits = loyalty.visits || 0
  const totalVisits = loyalty.totalVisits || 0
  const currentCycle = loyalty.currentCycle || 1
  const claimedRewards = loyalty.claimedRewards || []

  return (
    <div className="space-y-4">
      {/* 1. Tarjeta con los 5 sellos del ciclo actual */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-gold" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Sellos del ciclo actual
            </h3>
          </div>
          <span className="text-xs font-bold tabular-nums text-gold">
            {visits} de {LOYALTY_TARGET} sellos
          </span>
        </div>

        {/* Los 5 sellos visuales */}
        <div className="flex items-center justify-between gap-2 px-1 py-2 sm:px-4">
          {Array.from({ length: LOYALTY_TARGET }).map((_, i) => {
            const isFilled = i < visits
            const isFifth = i === LOYALTY_TARGET - 1

            return (
              <div
                key={i}
                className="flex flex-col items-center gap-1.5"
              >
                <div
                  className={`flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 ${
                    isFilled
                      ? 'bg-gold text-on-accent shadow-[0_4px_14px_-2px_var(--accent-glow)]'
                      : 'border-2 border-dashed border-gold/40 text-gold/50 bg-[var(--bg-tertiary)]'
                  }`}
                >
                  {isFilled ? (
                    <Check size={20} strokeWidth={3} />
                  ) : isFifth ? (
                    <Gift size={18} />
                  ) : (
                    <Scissors size={17} />
                  )}
                </div>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  {i + 1}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. Métricas del programa */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
            Visitas ciclo
          </span>
          <span className="mt-1 block text-lg font-bold tabular-nums text-[var(--text-primary)]">
            {visits} / {LOYALTY_TARGET}
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
            Visitas totales
          </span>
          <span className="mt-1 block text-lg font-bold tabular-nums text-[var(--text-primary)]">
            {totalVisits}
          </span>
        </div>

        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
            Ciclo
          </span>
          <span className="mt-1 block text-lg font-bold tabular-nums text-gold">
            #{currentCycle}
          </span>
        </div>
      </div>

      {/* 3. Lista de premios obtenidos */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Premios del cliente ({claimedRewards.length})
        </h3>

        {claimedRewards.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 text-center text-xs text-[var(--text-muted)]">
            <Gift size={28} className="mx-auto mb-1.5 text-gold/30" />
            Sin premios registrados en esta tarjeta
          </div>
        ) : (
          <div className="space-y-2">
            {claimedRewards.map((reward, idx) => {
              const isUsed = Boolean(reward.usedAt)
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isUsed
                          ? 'border border-[var(--border-color)] bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
                          : 'border border-green-500/30 bg-green-500/10 text-green-400'
                      }`}
                    >
                      <Gift size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs text-[var(--text-primary)] truncate">
                        {reward.rewardName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isUsed
                          ? `Usado el ${formatShortDate(reward.usedAt)}`
                          : reward.claimedAt
                          ? `Reclamado el ${formatShortDate(reward.claimedAt)}`
                          : 'Premio disponible'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      isUsed
                        ? 'border-[var(--border-color)] bg-[var(--bg-tertiary)] text-[var(--text-muted)]'
                        : 'border-green-500/30 bg-green-500/10 text-green-400'
                    }`}
                  >
                    {isUsed ? 'Usado' : 'Disponible'}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
