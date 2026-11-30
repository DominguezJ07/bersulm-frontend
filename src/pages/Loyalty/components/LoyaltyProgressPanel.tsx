import { CalendarDays, Gift } from 'lucide-react'

interface LoyaltyProgressPanelProps {
  visits: number
  isRewardPending: boolean
  onBook: () => void
  onPlay: () => void
}

export function LoyaltyProgressPanel({
  visits,
  isRewardPending,
  onBook,
  onPlay,
}: LoyaltyProgressPanelProps) {
  const radius = 43
  const circumference = 2 * Math.PI * radius
  const clampedVisits = Math.min(Math.max(visits, 0), 5)
  const strokeDashoffset = circumference * (1 - clampedVisits / 5)
  const remaining = 5 - visits

  return (
    <div className="mobile-card mobile-hero rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-3 sm:p-8 flex flex-col justify-between h-full">
      <div className="flex flex-col items-center gap-6 max-sm:flex-row max-sm:gap-3 text-center max-sm:text-left sm:flex-row sm:text-left">
        {/* Anillo de progreso SVG 104x104 */}
        <div className="relative flex h-[104px] w-[104px] max-sm:size-[76px] shrink-0 items-center justify-center">
          <svg className="h-[104px] w-[104px] max-sm:size-[76px] -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="var(--bg-tertiary)"
              strokeWidth="10"
            />
            <circle
              cx="52"
              cy="52"
              r={radius}
              fill="none"
              stroke="var(--color-gold)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {visits}/5
            </span>
            <span className="text-xs text-[var(--text-muted)]">visitas</span>
          </div>
        </div>

        {/* Texto explicativo */}
        <div className="flex flex-1 flex-col justify-center">
          {isRewardPending ? (
            <>
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                ¡Completaste tu tarjeta!
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Juega y descubre tu premio.
              </p>
            </>
          ) : visits === 0 ? (
            <>
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                Empieza tu tarjeta
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Tu primera cita completada suma tu primera visita.
              </p>
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                {`Te faltan ${remaining} visita${remaining === 1 ? '' : 's'}`}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                para jugar por tu próximo premio.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Barra con los 5 pasos */}
      <div className="mt-6 flex gap-2 max-sm:mt-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
              i < visits ? 'bg-gold' : 'bg-[var(--bg-tertiary)]'
            }`}
          />
        ))}
      </div>

      {/* Botón principal */}
      <button
        type="button"
        onClick={isRewardPending ? onPlay : onBook}
        className="mobile-primary-action mt-6 flex w-full max-sm:mt-3 items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 active:scale-[0.98]"
      >
        {isRewardPending ? (
          <>
            <Gift size={18} />
            <span>Jugar ahora</span>
          </>
        ) : (
          <>
            <CalendarDays size={18} />
            <span>Reservar mi próxima cita</span>
          </>
        )}
      </button>
    </div>
  )
}
