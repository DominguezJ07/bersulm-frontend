import { Trophy, Gift, Sparkles } from 'lucide-react'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export interface SorteoCountdownProps {
  timeLeft: TimeLeft
  raffleDate: string | null
  prizeName?: string | null
  prizeDescription?: string | null
  prizeImage?: string | null
  source: 'raffle' | 'default'
  isReady?: boolean
  compact?: boolean
  title?: string
}

function formatRaffleDate(dateStr: string | null): string | null {
  if (!dateStr) return null
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return null
    const formatted = d.toLocaleString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
    })
    return `Sorteo: ${formatted.charAt(0).toUpperCase() + formatted.slice(1)}`
  } catch {
    return null
  }
}

export function SorteoCountdown({
  timeLeft,
  raffleDate,
  prizeName,
  prizeDescription,
  prizeImage,
  source,
  isReady = false,
  compact = false,
  title,
}: SorteoCountdownProps) {
  const formattedDate = formatRaffleDate(raffleDate)
  const displayTitle =
    title ??
    (isReady
      ? '¡Hoy es el sorteo!'
      : compact
      ? 'Próximo sorteo'
      : 'Falta poco para el próximo sorteo')

  const units = [
    { label: 'Días', value: timeLeft.days },
    { label: 'Horas', value: timeLeft.hours },
    { label: 'Min', value: timeLeft.minutes },
    { label: 'Seg', value: timeLeft.seconds },
  ]

  const hasImage = Boolean(prizeImage && !compact)

  return (
    <section
      className={`mobile-card mobile-hero relative overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      {!compact && (
        <span
          aria-hidden
          className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-3xl"
        />
      )}

      <div className={hasImage ? 'grid grid-cols-1 gap-6 max-sm:grid-cols-[minmax(0,1fr)_4rem] max-sm:gap-2 lg:grid-cols-12 lg:items-center' : ''}>
        <div className={hasImage ? 'max-sm:contents lg:col-span-7' : ''}>
          <div className="flex min-w-0 flex-col items-start">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold-text)]">
              <span className="h-2 w-2 rounded-full bg-gold motion-safe:animate-pulse" />
              Próximo sorteo
            </span>

            <h2 className="mt-3 text-2xl max-sm:mt-1 font-semibold sm:text-3xl">
              {displayTitle}
            </h2>

            {formattedDate && (
              <p className="mt-2 max-sm:mt-1 text-sm text-[var(--text-secondary)]">
                {formattedDate}
              </p>
            )}

            {source === 'raffle' && prizeName && (
              <>
                <span className="mt-3 max-sm:mt-1 inline-flex items-center gap-2 rounded-full bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
                  <Trophy size={14} /> Premio: {prizeName}
                </span>
                {prizeDescription && (
                  <p className="mt-2 max-sm:mt-1 text-sm text-[var(--text-secondary)]">
                    {prizeDescription}
                  </p>
                )}
              </>
            )}

            {source === 'default' && (
              <span className="mt-3 max-sm:mt-1 inline-flex items-center gap-2 rounded-full bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
                <Gift size={14} /> Pronto anunciaremos el premio del mes
              </span>
            )}
          </div>

          {isReady ? (
            <div className="mobile-card mt-6 flex flex-col max-sm:col-span-full items-center justify-center gap-3 rounded-2xl max-sm:mt-2 max-sm:gap-2 border border-gold/30 bg-gold/10 p-6 text-center sm:p-8">
              <Sparkles className="h-8 w-8 text-gold animate-bounce" />
              <p className="text-xl font-bold text-[var(--gold-text)] sm:text-2xl">
                Estamos por girar la ruleta. ¡Atento!
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                La ruleta gira en vivo cuando termine la cuenta regresiva.
              </p>
            </div>
          ) : (
            <div role="timer" aria-live="off" className="mt-6 grid grid-cols-4 max-sm:col-span-full max-sm:mt-1 gap-2 sm:gap-4">
              <span className="sr-only">
                {`Faltan ${timeLeft.days} días, ${timeLeft.hours} horas y ${timeLeft.minutes} minutos`}
              </span>
              {units.map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/50 py-4 text-center max-sm:rounded-[14px] max-sm:py-1.5 sm:py-6"
                >
                  <div
                    className={`font-bold tabular-nums text-[var(--gold-text)] ${
                      compact ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'
                    }`}
                  >
                    {String(value).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] sm:text-xs">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="mt-5 text-sm text-[var(--text-secondary)] max-sm:col-span-full max-sm:mt-1">
            La ruleta gira en vivo cuando el contador llegue a cero.
          </p>
        </div>

        {hasImage && prizeImage && (
          <div className="mt-4 flex justify-center max-sm:col-start-2 max-sm:row-start-1 max-sm:mt-0 max-sm:self-start lg:col-span-5 lg:mt-0">
            <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-gold/20 shadow-xl sm:max-w-sm">
              <img
                src={prizeImage}
                alt={prizeName ?? 'Premio del sorteo'}
                className="aspect-square w-full rounded-2xl object-cover max-sm:h-16 max-sm:rounded-[14px]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
