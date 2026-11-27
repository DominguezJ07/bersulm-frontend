import { Check } from 'lucide-react'

const steps = ['Servicio', 'Fecha y Hora', 'Confirmar']

export interface StepIndicatorProps {
  currentStep: number
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav
      aria-label="Progreso de la reserva"
      className="mb-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3 sm:px-6"
    >
      <span className="sr-only">Paso {currentStep + 1} de 3</span>
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((label, index) => {
          const completed = index < currentStep
          const active = index === currentStep

          return (
            <li
              key={label}
              className={
                index < 2
                  ? 'flex flex-1 items-center gap-2 sm:gap-3'
                  : 'flex items-center gap-2 sm:gap-3'
              }
              aria-current={active ? 'step' : undefined}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all ${
                  completed
                    ? 'bg-gold text-on-accent'
                    : active
                      ? 'bg-gold text-on-accent ring-4 ring-gold/20'
                      : 'border border-[var(--border-color)] text-[var(--text-muted)]'
                }`}
              >
                {completed ? (
                  <Check size={14} strokeWidth={3} />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>

              <span
                className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'hidden sm:inline text-[var(--text-muted)]'
                }`}
              >
                {label}
              </span>

              {index < 2 && (
                <span
                  aria-hidden
                  className="h-px flex-1 rounded-full bg-[var(--border-color)] overflow-hidden"
                >
                  <span
                    className="block h-full bg-gold transition-all duration-500"
                    style={{ width: index < currentStep ? '100%' : '0%' }}
                  />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
export default StepIndicator
