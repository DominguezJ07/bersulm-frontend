import { Trophy, Award } from 'lucide-react'
import type { LeaguePrize } from '@/types/league'

interface PrizePodiumProps {
  prizes?: LeaguePrize[]
}

export function PrizePodium({ prizes }: PrizePodiumProps) {
  if (!prizes || prizes.length === 0) return null

  const p1 = prizes.find((p) => p.position === 1)
  const p2 = prizes.find((p) => p.position === 2)
  const p3 = prizes.find((p) => p.position === 3)

  const podiumItems = [
    { prize: p2, pos: 2, medal: '🥈', label: '2.° Lugar', border: 'border-zinc-400/30', bg: 'bg-zinc-500/10', orderClass: 'md:order-1 md:mt-6' },
    { prize: p1, pos: 1, medal: '🥇', label: '1.er Lugar', border: 'border-gold/50', bg: 'bg-gold/15', orderClass: 'md:order-2 md:-mt-2', isFirst: true },
    { prize: p3, pos: 3, medal: '🥉', label: '3.er Lugar', border: 'border-amber-700/30', bg: 'bg-amber-700/10', orderClass: 'md:order-3 md:mt-8' },
  ].filter((item) => Boolean(item.prize))

  return (
    <section aria-labelledby="prizes-heading" className="space-y-4">
      <div className="flex items-center gap-2">
        <Trophy size={20} className="text-gold" />
        <h2 id="prizes-heading" className="text-xl font-bold text-[var(--text-primary)]">
          Premios de la temporada
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 items-stretch">
        {podiumItems.map(({ prize, pos, medal, label, border, bg, orderClass, isFirst }) => {
          if (!prize) return null
          return (
            <div
              key={pos}
              className={`relative flex min-w-0 flex-col justify-between rounded-3xl border ${border} ${
                isFirst
                  ? 'bg-gradient-to-b from-gold/20 via-[var(--bg-secondary)] to-[var(--bg-secondary)] shadow-lg shadow-gold/10 ring-1 ring-gold/30'
                  : 'bg-[var(--bg-secondary)] shadow-sm'
              } p-3 transition sm:p-5 hover:border-gold/50 ${orderClass}`}
            >
              {isFirst && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border border-gold/40 bg-gold px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-on-accent shadow-xs">
                  Premio Mayor
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl" role="img" aria-label={label}>
                    {medal}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${bg} ${
                      isFirst ? 'text-gold' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {label}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="wrap-anywhere text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    {prize.title}
                  </h3>
                  <p className="wrap-anywhere text-xs text-[var(--text-secondary)] leading-relaxed">
                    {prize.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <Award size={13} className="text-gold shrink-0" />
                <span>Posición #{pos} en la clasificación final</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

