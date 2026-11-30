import { ArrowRight } from 'lucide-react'
import type { Service } from '@/types'

export interface BookingActionBarProps {
  step: number
  service: Service | null
  date: Date | null
  time: string
  canContinue: boolean
  onBack: () => void
  onNext: () => void
}

function formatPrice(price: unknown): string {
  if (price === undefined || price === null || price === '') return ''
  const numeric = typeof price === 'number' ? price : Number(price)
  if (!Number.isNaN(numeric)) {
    return `$${numeric.toLocaleString('es-CO')}`
  }
  return String(price).startsWith('$') ? String(price) : `$${price}`
}

function formatDuration(service: Service): string {
  const d = service.durationMin ?? service.duration ?? service.length ?? service.duration_minutes
  return d ? `${d} min` : '30 min'
}

export function BookingActionBar({
  step,
  service,
  date,
  time,
  canContinue,
  onBack,
  onNext,
}: BookingActionBarProps) {
  let details = ''
  if (service) {
    const priceStr = formatPrice(service.price)
    const durationStr = formatDuration(service)
    details = [priceStr, durationStr].filter(Boolean).join(' · ')

    if (date) {
      const formattedDate = date.toLocaleDateString('es-CO', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
      details += ` · ${formattedDate}`
    }

    if (time) {
      details += ` · ${time}`
    }
  }

  return (
    <div className="sticky z-40 mt-8 max-sm:mt-5 bottom-[calc(var(--mobile-nav-h,0px)+12px)] lg:bottom-6">
      <div className="mobile-card mx-auto flex max-w-3xl items-center gap-4 max-sm:gap-2 rounded-2xl border border-gold/30 bg-[var(--bg-secondary)]/90 p-3 pl-5 shadow-2xl backdrop-blur-md">
        <div className="min-w-0 flex-1" aria-live="polite">
          {!service ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Elige un servicio para continuar
            </p>
          ) : (
            <div>
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {service.name || service.title || 'Servicio'}
              </p>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {details}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {step === 1 && (
            <button
              type="button"
              onClick={onBack}
              className="mobile-secondary-action cursor-pointer rounded-full px-4 max-sm:px-2 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              Atrás
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={!canContinue}
            className="mobile-primary-action inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold px-6 max-sm:px-3 py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Continuar</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
export default BookingActionBar
