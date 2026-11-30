import { Check, Gift, Scissors } from 'lucide-react'

interface LoyaltyBannerProps {
  visits: number | null
  isLoggedIn: boolean
  onCta: () => void
}

export function LoyaltyBanner({ visits, isLoggedIn, onCta }: LoyaltyBannerProps) {
  const currentVisits = visits ?? 0

  return (
    <section className="py-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <div className="mobile-card mobile-hero relative overflow-hidden rounded-[2rem] border border-gold/30 bg-gradient-to-br from-[var(--bg-secondary)] via-[var(--bg-tertiary)] to-[var(--bg-secondary)] p-3 sm:p-12">
          <span
            aria-hidden
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/20 blur-3xl"
          />

          <div className="relative grid items-center gap-10 max-sm:gap-2 lg:grid-cols-2">
            {/* Izquierda */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold-text)]">
                Programa de fidelidad
              </p>
              <h2 className="mt-3 text-3xl max-sm:mt-1 font-semibold sm:text-4xl text-[var(--text-primary)]">
                Cada 5 visitas, un premio
              </h2>
              <p className="mt-4 text-base max-sm:mt-2 max-sm:text-sm text-[var(--text-secondary)]">
                Suma una visita por cada cita completada y desbloquea un juego con premios: bebidas, descuentos y más.
              </p>
              <button
                type="button"
                onClick={onCta}
                className="mobile-primary-action mt-8 inline-flex max-sm:mt-3 items-center justify-center rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-on-accent transition hover:brightness-110"
              >
                {isLoggedIn ? 'Ver mi tarjeta' : 'Crear mi cuenta'}
              </button>
            </div>

            {/* Derecha */}
            <div className="mobile-card rounded-3xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-3 backdrop-blur sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  Tarjeta BERSULM
                </h3>
                <span className="text-sm font-medium text-[var(--gold-text)]">
                  {visits !== null ? `${visits}/5 visitas` : '5 visitas = 1 premio'}
                </span>
              </div>

              <div className="mt-6 grid min-w-0 grid-cols-5 gap-1.5 max-sm:mt-2 max-sm:max-w-44 sm:gap-3">
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = i < currentVisits
                  const isFifth = i === 4
                  return (
                    <div
                      key={i}
                      className={`flex aspect-square items-center justify-center rounded-full border-2 ${
                        filled
                          ? 'border-gold bg-gold text-on-accent'
                          : 'border-dashed border-gold/40 text-gold/40'
                      }`}
                    >
                      {filled ? (
                        <Check size={18} />
                      ) : isFifth ? (
                        <Gift size={18} />
                      ) : (
                        <Scissors size={16} />
                      )}
                    </div>
                  )
                })}
              </div>

              <p className="mt-6 text-sm text-[var(--text-secondary)] max-sm:mt-2">
                {visits === 5
                  ? '¡Tienes un premio esperando!'
                  : `Te faltan ${5 - currentVisits} visitas para tu próximo premio`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
