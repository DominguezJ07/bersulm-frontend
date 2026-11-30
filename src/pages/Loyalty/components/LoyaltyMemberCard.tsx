import { useState } from 'react'
import { Check, Gift, RotateCw, Scissors } from 'lucide-react'
import logo from '@/assets/logo-bersulm-512.png'

interface LoyaltyMemberCardProps {
  name: string
  visits: number
  totalVisits: number
  cycle: number
  rewardsCount: number
  rewardReady?: boolean
}

export function LoyaltyMemberCard({
  name,
  visits,
  totalVisits,
  cycle,
  rewardsCount,
  rewardReady,
}: LoyaltyMemberCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div className="w-full max-w-[440px] flex flex-col">
      <style>{`
        .loyalty-card-3d {
          perspective: 1000px;
        }
        .loyalty-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .loyalty-card-inner.flipped {
          transform: rotateY(180deg);
        }
        .loyalty-card-face {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .loyalty-card-back {
          transform: rotateY(180deg);
        }
        @media (prefers-reduced-motion: reduce) {
          .loyalty-card-inner {
            transition: none !important;
          }
        }
      `}</style>

      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label="Tarjeta de membresía BERSULM. Toca para girar"
        onClick={() => setIsFlipped((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setIsFlipped((prev) => !prev)
          }
        }}
        className="group relative w-full aspect-[1.6/1] cursor-pointer loyalty-card-3d select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-[28px] max-sm:rounded-[14px]"
      >
        <div className={`loyalty-card-inner ${isFlipped ? 'flipped' : ''}`}>
          {/* FRENTE */}
          <div className="loyalty-card-face absolute inset-0 overflow-hidden rounded-[28px] max-sm:rounded-[14px] border border-gold/30 p-3 sm:p-6 bg-[linear-gradient(135deg,var(--bg-tertiary),var(--bg-secondary)_55%,var(--bg-primary))] shadow-[0_18px_40px_-18px_var(--accent-glow-soft)] flex flex-col justify-between">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-gold/10 blur-2xl"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_40%,var(--accent-glow-soft)_50%,transparent_60%)] translate-x-[-100%] transition-transform duration-1000 group-hover:translate-x-[100%]"
            />

            {/* Fila superior */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={logo} alt="" className="h-12 w-12 max-sm:size-9 rounded-full object-contain" />
                <div>
                  <p className="text-sm font-bold tracking-[0.3em] text-[var(--gold-text)]">
                    BERSULM
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--text-muted)]">
                    Membresía
                  </p>
                </div>
              </div>
              {rewardReady ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-on-accent motion-safe:animate-pulse">
                  <Gift size={12} /> ¡Premio listo!
                </span>
              ) : (
                <span className="rounded-full border border-gold/30 px-2.5 py-1 text-[11px] font-semibold text-[var(--gold-text)]">
                  Ciclo {cycle}
                </span>
              )}
            </div>

            {/* Centro */}
            <div className="relative z-10 my-auto">
              <p className="text-xl font-semibold uppercase tracking-[0.12em] text-[var(--text-primary)] truncate">
                {name}
              </p>
            </div>

            {/* Abajo */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, i) => {
                  const isFilled = i < visits
                  const isFifth = i === 4
                  return (
                    <div
                      key={i}
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isFilled
                          ? 'bg-gold text-on-accent shadow-[0_4px_12px_-2px_var(--accent-glow)]'
                          : 'border-2 border-dashed border-gold/40 text-gold/50'
                      }`}
                    >
                      {isFilled ? (
                        <Check size={16} strokeWidth={3} />
                      ) : isFifth ? (
                        <Gift size={15} />
                      ) : (
                        <Scissors size={14} />
                      )}
                    </div>
                  )
                })}
              </div>
              <span className="text-sm font-bold tabular-nums text-[var(--gold-text)]">
                {visits}/5
              </span>
            </div>
          </div>

          {/* REVERSO */}
          <div className="loyalty-card-face loyalty-card-back absolute inset-0 overflow-hidden rounded-[28px] max-sm:rounded-[14px] border border-gold/30 p-3 sm:p-6 bg-[linear-gradient(135deg,var(--bg-tertiary),var(--bg-secondary)_55%,var(--bg-primary))] shadow-[0_18px_40px_-18px_var(--accent-glow-soft)] flex flex-col justify-between">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-36 w-36 rounded-full bg-gold/10 blur-2xl"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_40%,var(--accent-glow-soft)_50%,transparent_60%)] translate-x-[-100%] transition-transform duration-1000 group-hover:translate-x-[100%]"
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--gold-text)]">
                  Detalles de tu tarjeta
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {totalVisits}
                  </span>
                  <span className="mt-1 text-[11px] uppercase text-[var(--text-muted)]">
                    Visitas totales
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {cycle}
                  </span>
                  <span className="mt-1 text-[11px] uppercase text-[var(--text-muted)]">
                    Ciclo actual
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {rewardsCount}
                  </span>
                  <span className="mt-1 text-[11px] uppercase text-[var(--text-muted)]">
                    Premios ganados
                  </span>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Cada cita completada suma 1 visita. Al llegar a 5, juegas por un premio y empieza un ciclo nuevo.
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-pressed={isFlipped}
        onClick={() => setIsFlipped((prev) => !prev)}
        className="mt-3 flex items-center gap-2 rounded-full border border-[var(--border-color)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-gold hover:text-[var(--gold-text)] self-center lg:self-start"
      >
        <RotateCw size={14} /> {isFlipped ? 'Ver frente' : 'Ver detalles'}
      </button>
    </div>
  )
}
