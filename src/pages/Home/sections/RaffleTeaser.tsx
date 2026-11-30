import { useState, useEffect } from 'react'
import { ArrowRight, Trophy } from 'lucide-react'

interface RaffleTeaserProps {
  prizeName: string
  prizeImage?: string
  countdown: number
  onCta: () => void
}

export function RaffleTeaser({
  prizeName,
  prizeImage,
  countdown,
  onCta,
}: RaffleTeaserProps) {
  const [timeLeft, setTimeLeft] = useState(countdown)

  useEffect(() => {
    setTimeLeft(countdown)
  }, [countdown])

  useEffect(() => {
    if (timeLeft <= 0) return
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [timeLeft])

  const days = Math.floor(timeLeft / 86400)
  const hours = Math.floor((timeLeft % 86400) / 3600)
  const minutes = Math.floor((timeLeft % 3600) / 60)

  return (
    <section className="pb-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <div className="mobile-hero grid overflow-hidden rounded-[2rem] max-sm:rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-secondary)] md:grid-cols-2">
          {/* Izquierda */}
          {prizeImage ? (
            <img
              src={prizeImage}
              alt={prizeName}
              loading="lazy"
              className="h-64 w-full object-cover max-sm:h-20 md:h-full"
            />
          ) : (
            <div className="flex h-64 items-center justify-center max-sm:h-16 bg-gold/10 md:h-full">
              <Trophy size={64} className="text-gold max-sm:size-10" />
            </div>
          )}

          {/* Derecha */}
          <div className="flex min-w-0 flex-col justify-center p-3 sm:p-10">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold-text)]">
                Sorteo del mes
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-semibold sm:text-3xl text-[var(--text-primary)]">
              {prizeName}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Participa y gana. El ganador se elige en vivo.
            </p>

            {timeLeft <= 0 ? (
              <p className="mt-6 text-base font-semibold max-sm:mt-2 text-[var(--gold-text)]">
                ¡El sorteo está por realizarse!
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-3 max-sm:mt-2 max-sm:gap-2 max-w-sm">
                <div className="rounded-2xl bg-[var(--bg-primary)]/60 px-4 py-3 max-sm:rounded-[14px] max-sm:px-2 max-sm:py-1 text-center">
                  <span className="block text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {String(days).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] uppercase text-[var(--text-muted)]">
                    Días
                  </span>
                </div>
                <div className="rounded-2xl bg-[var(--bg-primary)]/60 px-4 py-3 max-sm:rounded-[14px] max-sm:px-2 max-sm:py-1 text-center">
                  <span className="block text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {String(hours).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] uppercase text-[var(--text-muted)]">
                    Horas
                  </span>
                </div>
                <div className="rounded-2xl bg-[var(--bg-primary)]/60 px-4 py-3 max-sm:rounded-[14px] max-sm:px-2 max-sm:py-1 text-center">
                  <span className="block text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {String(minutes).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] uppercase text-[var(--text-muted)]">
                    Minutos
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onCta}
              className="mobile-primary-action mt-8 inline-flex max-sm:mt-2 items-center justify-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-on-accent transition hover:brightness-110 self-start"
            >
              Ver sorteo
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
