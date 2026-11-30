import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Edit2, Eye, EyeOff } from 'lucide-react'
import type { Service } from '@/types'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
import { getCategoryMeta } from './serviceCategoryMeta'

export interface ServiceCardProps {
  service: Service
  onBook?: (service: Service) => void
  isAdmin?: boolean
  onEdit?: (service: Service) => void
  onToggleActive?: (service: Service) => void
  isToggling?: boolean
  index?: number
}

function formatPrice(price: number | string | undefined): string {
  if (price === undefined || price === null || price === '') return '-'
  if (typeof price === 'number') {
    return `$${price.toLocaleString('es-CO')}`
  }
  const numeric = Number(price)
  if (!Number.isNaN(numeric) && price.trim() !== '') {
    return `$${numeric.toLocaleString('es-CO')}`
  }
  return String(price).startsWith('$') ? String(price) : `$${price}`
}

function formatDuration(service: Service): string {
  const d = service.durationMin ?? service.duration ?? service.length ?? service.duration_minutes
  return d ? `${d} min` : '30 min'
}

export function ServiceCard({
  service,
  onBook,
  isAdmin = false,
  onEdit,
  onToggleActive,
  isToggling = false,
  index,
}: ServiceCardProps) {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [imageError, setImageError] = useState(false)
  const isAvailable = service.isActive !== false
  const serviceId = service._id || service.id || ''
  const { Icon, label } = getCategoryMeta(service.category)
  const hasImage = Boolean(service.image) && !imageError
  const ordinal = typeof index === 'number' ? String(index + 1).padStart(2, '0') : null
  const description =
    service.description ||
    service.desc ||
    'Servicio profesional de barbería con atención personalizada.'

  const handleBook = () => {
    if (!isAvailable) return

    if (onBook) {
      onBook(service)
      return
    }

    if (!isAuthenticated) {
      navigate(`${ROUTES.LOGIN}?redirect=${ROUTES.RESERVAS}&servicio=${encodeURIComponent(serviceId)}`)
      return
    }

    navigate(ROUTES.RESERVAS, {
      state: {
        selectedService: service,
        serviceId,
      },
    })
  }

  return (
    <article
      data-testid="service-card"
      className={`group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-3xl max-sm:rounded-[14px]
        border border-[var(--border-color)] bg-gradient-to-br from-[var(--bg-secondary)]
        to-[var(--bg-tertiary)] transition-all duration-500 ease-out
        hover:-translate-y-1.5 hover:border-gold/60
        hover:shadow-[0_20px_50px_-12px_var(--accent-glow)]
        motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        !isAvailable ? (isAdmin ? 'opacity-70' : 'pointer-events-none opacity-60 grayscale-[40%]') : ''
      }`}
    >
      {/* Línea dorada superior */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
        bg-gradient-to-r from-transparent via-gold to-transparent opacity-40
        transition-opacity duration-500 group-hover:opacity-100"
      />
      {/* Brillo radial al hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10
        bg-[radial-gradient(circle_at_85%_0%,var(--accent-glow-soft),transparent55%)]
        opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      {hasImage ? (
        <div className="relative h-24 w-full overflow-hidden sm:h-36 lg:h-44">
          <img
            src={service.image}
            alt={service.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full max-w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t
            from-[var(--bg-secondary)] via-[var(--bg-secondary)]/20 to-transparent"
          />
        </div>
      ) : (
        <Icon
          aria-hidden="true"
          size={150}
          strokeWidth={1}
          className="pointer-events-none absolute -right-8 -top-8 -z-10 rotate-12 text-gold
            opacity-[0.07] transition-all duration-700 ease-out
            group-hover:rotate-0 group-hover:opacity-[0.14]"
        />
      )}

      <div className={`relative flex min-w-0 flex-1 flex-col p-3 lg:p-6 ${hasImage ? '-mt-4 lg:-mt-8' : ''}`}>
        {/* Encabezado: icono + categoría + número */}
        <div className="flex min-w-0 items-center gap-1.5 lg:gap-3">
          <div
            className="flex size-7 shrink-0 lg:size-12 items-center justify-center rounded-2xl
            bg-gold/10 text-gold ring-1 ring-gold/30 transition-all duration-500
            group-hover:bg-gold group-hover:text-on-accent"
          >
            <Icon size={22} aria-hidden="true" className="max-lg:size-4" />
          </div>
          <span className="min-w-0 wrap-anywhere text-[10px] font-semibold uppercase lg:text-[11px] lg:tracking-[0.28em] text-[var(--gold-text)]">
            {label}
          </span>
          {ordinal && (
            <span aria-hidden="true" className="ml-auto shrink-0 font-mono text-[10px] lg:text-sm text-[var(--text-muted)]">
              {ordinal}
            </span>
          )}
        </div>

        <h2
          title={service.name}
          className="mt-2 line-clamp-2 wrap-anywhere text-sm font-semibold leading-snug lg:mt-5 lg:text-[1.35rem]
          tracking-tight text-[var(--text-primary)]"
        >
          {service.name}
        </h2>
        <p className="mt-1 line-clamp-2 wrap-anywhere text-xs lg:mt-2 lg:min-h-[2.75rem] lg:text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>

        <div className="mt-auto grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-x-1 gap-y-2 pt-2 lg:contents">
          {/* Chips */}
          <div className="min-w-0 max-lg:contents lg:mt-5 lg:flex lg:flex-wrap lg:items-center lg:gap-2">
            <span
              className="col-start-2 row-start-1 inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-medium text-[var(--text-secondary)]
              lg:gap-1.5 lg:rounded-full lg:border lg:border-[var(--border-color)] lg:bg-[var(--bg-primary)]/60 lg:px-3 lg:py-1 lg:text-xs"
            >
              <Clock size={13} className="hidden shrink-0 text-gold sm:block" aria-hidden="true" />
              <span>{formatDuration(service)}</span>
            </span>
            {(service.leaguePoints ?? 0) > 0 && (
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-gold/40 max-lg:col-span-2 max-lg:justify-self-start
                bg-gold/15 px-2.5 py-1 text-xs font-bold text-[var(--gold-text)] shadow-xs"
              >
                +{service.leaguePoints} pts
              </span>
            )}
            {!isAvailable && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 max-lg:col-span-2 max-lg:justify-self-start
                bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400"
              >
                <EyeOff size={13} aria-hidden="true" />
                Inactivo
              </span>
            )}
          </div>

          {/* Pie: precio + acción */}
          <div className="min-w-0 max-lg:contents lg:mt-auto lg:pt-6">
            <div
              aria-hidden="true"
              className="hidden h-px w-full bg-gradient-to-r from-gold/50 lg:block
              via-[var(--border-color)] to-transparent"
            />
            <div className="min-w-0 max-lg:contents lg:mt-5 lg:flex lg:flex-wrap lg:items-end lg:justify-between lg:gap-4">
              <div className="min-w-0 max-lg:col-start-1 max-lg:row-start-1">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  Precio
                </p>
                <p className="mt-1 whitespace-nowrap text-sm font-bold leading-none tabular-nums text-[var(--gold-text)] lg:text-3xl">
                  {formatPrice(service.price)}
                </p>
              </div>

              {!isAdmin &&
                (isAvailable ? (
                  <button
                    type="button"
                    onClick={handleBook}
                    aria-label={`Reservar ${service.name}`}
                    className="mobile-primary-action group/btn inline-flex h-10 max-sm:h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gold max-lg:col-span-2 lg:h-auto lg:w-auto
                    px-2 text-sm font-semibold text-on-accent lg:px-5 lg:py-2.5
                    shadow-[0_8px_24px_-6px_var(--accent-glow)] transition-all duration-300
                    hover:brightness-110 hover:shadow-[0_12px_30px_-6px_var(--accent-glow)]
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold
                    focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-secondary)]
                    active:scale-95"
                  >
                    <span>Reservar</span>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/btn:translate-x-1"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="cursor-not-allowed rounded-full border max-lg:col-span-2 border-[var(--border-color)]
                    bg-[var(--bg-card)] px-4 py-2 text-xs font-medium text-[var(--text-muted)]"
                  >
                    No disponible
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Acciones de Administrador */}
        {isAdmin && (
          <div className="mt-3 flex min-w-0 flex-col gap-2 sm:flex-row lg:mt-5 border-t border-[var(--border-color)] pt-4 pointer-events-auto">
            <button
              type="button"
              onClick={() => onEdit?.(service)}
              className="mobile-secondary-action flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-gold"
            >
              <Edit2 size={12} />
              Editar
            </button>
            <button
              type="button"
              onClick={() => onToggleActive?.(service)}
              disabled={isToggling}
              className={`mobile-secondary-action flex flex-1 items-center justify-center gap-1.5 rounded-2xl border py-2 text-xs font-semibold transition disabled:opacity-50 ${
                service.isActive
                  ? 'border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                  : 'border-green-500/20 bg-green-500/10 text-green-400 hover:bg-green-500/20'
              }`}
            >
              {isToggling ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-t-current border-current/30" />
              ) : service.isActive ? (
                <>
                  <EyeOff size={12} /> Desactivar
                </>
              ) : (
                <>
                  <Eye size={12} /> Activar
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
export default ServiceCard
