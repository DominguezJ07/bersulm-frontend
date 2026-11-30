import { Clock, Check } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiError'
import { useBirthdayPerk } from '@/hooks/useBirthdayPerk'
import { getCategoryMeta } from '@/components/services/serviceCategoryMeta'
import type { Service } from '@/types'

export interface ServiceSelectorProps {
  services: Service[]
  selectedService: Service | null
  loading: boolean
  error: Error | null
  onSelect: (service: Service) => void
  onContinue: () => void
  canContinue: boolean
}

function formatPrice(price: unknown): string {
  if (price === undefined || price === null || price === '') return '-'
  const numeric = typeof price === 'number' ? price : Number(price)
  if (!Number.isNaN(numeric)) {
    return `$${numeric.toLocaleString('es-CO')}`
  }
  return String(price).startsWith('$') ? String(price) : `$${price}`
}

function getDuration(service: Service): number | string {
  return (
    service.durationMin ??
    service.duration ??
    service.length ??
    service.duration_minutes ??
    30
  )
}

function getDisplayKey(service: Service): string {
  return String(service._id || service.id || service.name || service.title || '')
}

function getServiceKey(service: Service | null): string {
  return service ? String(service._id || service.id || service.name || service.title || '') : ''
}

function isBirthdayEligible(
  service: Service,
  eligibleCategories?: string[]
): boolean {
  const category = service.category?.toLowerCase()
  if (!category) return false
  if (eligibleCategories && eligibleCategories.length > 0) {
    return eligibleCategories.some((c) => c.toLowerCase() === category)
  }
  return category === 'corte'
}

export function ServiceSelector({
  services,
  selectedService,
  loading,
  error,
  onSelect,
  onContinue: _onContinue,
  canContinue: _canContinue,
}: ServiceSelectorProps) {
  const { data: birthdayPerk } = useBirthdayPerk()
  const birthdayAvailable = birthdayPerk?.available ?? false

  if (loading) {
    return (
      <section className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-t-gold border-[var(--border-color)]" />
          <span className="text-[var(--text-secondary)]">Cargando servicios...</span>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="text-center py-20">
        <p className="text-red-400">{getApiErrorMessage(error, 'Error cargando servicios. Intenta de nuevo.')}</p>
      </section>
    )
  }

  if (services.length === 0) {
    return (
      <section className="text-center py-20">
        <p className="text-[var(--text-secondary)]">No hay servicios disponibles.</p>
      </section>
    )
  }

  return (
    <section>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => {
          const selected =
            Boolean(selectedService) &&
            getServiceKey(selectedService) === getServiceKey(service)
          const { Icon, label } = getCategoryMeta(service.category)
          const duration = getDuration(service)
          const description = service.description || service.desc

          return (
            <button
              key={getDisplayKey(service)}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(service)}
              className={`group relative flex w-full min-w-0 items-start gap-3 rounded-2xl border p-3 sm:gap-4 sm:p-5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                selected
                  ? 'border-gold bg-gold/5 shadow-[0_12px_30px_-10px_var(--accent-glow)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:-translate-y-0.5 hover:border-gold/50'
              }`}
            >
              {/* 1. Icono de la categoría */}
              <div
                className={`flex size-9 shrink-0 sm:size-12 items-center justify-center rounded-xl ring-1 ring-gold/30 transition-colors ${
                  selected
                    ? 'bg-gold text-on-accent'
                    : 'bg-gold/10 text-gold'
                }`}
              >
                <Icon size={22} aria-hidden="true" />
              </div>

              {/* 2. Columna central */}
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="max-w-full truncate text-base font-semibold text-[var(--text-primary)]">
                    {service.name || service.title || 'Servicio'}
                  </span>
                  {birthdayAvailable &&
                    isBirthdayEligible(service, birthdayPerk?.eligibleCategories) && (
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold">
                        −{birthdayPerk?.discountPercent ?? 20}% hoy
                      </span>
                    )}
                </div>

                {description && (
                  <p className="mt-1 line-clamp-1 wrap-anywhere text-sm text-[var(--text-secondary)]">
                    {description}
                  </p>
                )}

                <div className="mt-3 flex min-w-0 flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Clock size={13} aria-hidden="true" />
                    <span>{duration} min</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase tracking-wider">{label}</span>
                </div>
              </div>

              {/* 3. Columna derecha */}
              <div className="flex flex-col items-end gap-3">
                <span className="whitespace-nowrap text-base font-bold tabular-nums sm:text-lg text-[var(--gold-text)]">
                  {formatPrice(service.price)}
                </span>
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                    selected
                      ? 'bg-gold'
                      : 'border border-[var(--border-color)]'
                  }`}
                >
                  {selected && (
                    <Check
                      size={14}
                      strokeWidth={3}
                      className="text-on-accent"
                    />
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
export default ServiceSelector
