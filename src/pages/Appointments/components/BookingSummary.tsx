import { CalendarDays, Clock, Timer } from 'lucide-react'
import { formatSpanishDate } from '@/lib/format'
import { getCategoryMeta } from '@/components/services/serviceCategoryMeta'
import type { Service, AppointmentQuote } from '@/types'

export interface BookingSummaryProps {
  selectedService: Service | null
  selectedDate: Date | null
  selectedTime: string
  quote?: AppointmentQuote | null
  submitting: boolean
  requestError: string
  onBack: () => void
  onConfirm: () => void
  onViewAppointments?: () => void
}

function formatServicePrice(service: Service | null): string {
  if (!service) return '-'
  const numeric = typeof service.price === 'number' ? service.price : Number(service.price)
  if (!Number.isNaN(numeric)) {
    return `$${numeric.toLocaleString('es-CO')}`
  }
  return String(service.price || '-')
}

function formatQuotePrice(value: number | string | undefined): string {
  if (value === undefined || value === null) return '-'
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return String(value)
  return `$${Math.round(num).toLocaleString('es-CO')}`
}

function formatCapitalizedDate(date: Date | null): string {
  if (!date) return '-'
  const str = formatSpanishDate(date)
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function BookingSummary({
  selectedService,
  selectedDate,
  selectedTime,
  quote,
  submitting,
  requestError,
  onBack,
  onConfirm,
  onViewAppointments,
}: BookingSummaryProps) {
  const hasDiscount = Boolean(quote && quote.discountPercent > 0)
  const finalPrice = hasDiscount ? quote?.finalPrice : selectedService?.price
  const originalPrice = hasDiscount ? quote?.originalPrice : undefined

  const { Icon: ServiceIcon } = getCategoryMeta(selectedService?.category)
  const duration =
    selectedService?.durationMin ??
    selectedService?.duration ??
    selectedService?.length ??
    selectedService?.duration_minutes ??
    30

  const discountAmount =
    hasDiscount && quote ? quote.originalPrice - quote.finalPrice : 0

  return (
    <section className="mx-auto max-w-4xl overflow-hidden rounded-3xl max-sm:rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-secondary)]">
      <div className="grid min-w-0 md:grid-cols-[minmax(0,1fr)_320px]">
        {/* IZQUIERDA */}
        <div className="min-w-0 p-4 max-sm:p-3 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            Resumen
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            Revisa y confirma
          </h2>

          <dl className="mt-6 max-sm:mt-3 divide-y divide-[var(--border-color)]">
            {/* 1. Servicio */}
            <div className="flex items-center gap-4 py-4 max-sm:gap-3 max-sm:py-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                <ServiceIcon size={20} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dt className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Servicio
                </dt>
                <dd className="truncate text-base font-semibold text-[var(--text-primary)]">
                  {selectedService?.name || selectedService?.title || 'Servicio'}
                </dd>
              </div>
            </div>

            {/* 2. Fecha */}
            <div className="flex items-center gap-4 py-4 max-sm:gap-3 max-sm:py-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                <CalendarDays size={20} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dt className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Fecha
                </dt>
                <dd className="truncate text-base font-semibold text-[var(--text-primary)]">
                  {formatCapitalizedDate(selectedDate)}
                </dd>
              </div>
            </div>

            {/* 3. Hora */}
            <div className="flex items-center gap-4 py-4 max-sm:gap-3 max-sm:py-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                <Clock size={20} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dt className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Hora
                </dt>
                <dd className="truncate text-base font-semibold text-[var(--text-primary)]">
                  {selectedTime || '-'}
                </dd>
              </div>
            </div>

            {/* 4. Duración */}
            <div className="flex items-center gap-4 py-4 max-sm:gap-3 max-sm:py-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
                <Timer size={20} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <dt className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Duración
                </dt>
                <dd className="truncate text-base font-semibold text-[var(--text-primary)]">
                  {duration} min
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {/* DERECHA */}
        <div className="flex min-w-0 flex-col border-t border-dashed border-[var(--border-color)] bg-[var(--bg-tertiary)] p-6 max-sm:p-3 sm:p-8 md:border-t-0 md:border-l">
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Subtotal</span>
              <span className="whitespace-nowrap font-semibold text-[var(--text-primary)]">
                {hasDiscount && quote && originalPrice !== undefined
                  ? formatQuotePrice(originalPrice)
                  : formatServicePrice(selectedService)}
              </span>
            </div>

            {hasDiscount && quote && (
              <div className="flex justify-between text-sm">
                <span className="font-medium text-gold">
                  Cumpleaños −{quote.discountPercent}%
                </span>
                <span className="font-semibold text-gold">
                  −{formatQuotePrice(discountAmount)}
                </span>
              </div>
            )}
          </div>

          <div className="my-5 h-px w-full bg-[var(--border-color)]" />

          <div className="flex items-baseline justify-between">
            <span className="text-base font-semibold text-[var(--text-primary)]">
              Total
            </span>
            <span className="whitespace-nowrap text-2xl font-bold tabular-nums sm:text-3xl text-[var(--gold-text)]">
              {hasDiscount && quote
                ? formatQuotePrice(finalPrice)
                : formatServicePrice(selectedService)}
            </span>
          </div>

          {requestError && (
            <div className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
              <p role="alert">{requestError}</p>
              {onViewAppointments && (
                <button
                  type="button"
                  onClick={onViewAppointments}
                  className="mt-2 rounded-full border border-[var(--border-color)] px-4 py-2 font-semibold text-[var(--text-primary)] hover:border-gold focus-visible:outline-2 focus-visible:outline-gold"
                >
                  Ver mis citas
                </button>
              )}
            </div>
          )}

          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={onConfirm}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-sm font-semibold text-on-accent transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-accent border-t-transparent" />
                  <span>Confirmando...</span>
                </>
              ) : (
                'Confirmar reserva'
              )}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="mt-3 w-full text-center text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cambiar fecha u hora
            </button>

            <p className="mt-4 text-center text-xs text-[var(--text-muted)]">
              Puedes cancelar desde Mis citas.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
export default BookingSummary
