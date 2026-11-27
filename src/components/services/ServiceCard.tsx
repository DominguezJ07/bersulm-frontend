import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Edit2, Eye, EyeOff } from 'lucide-react'
import type { Service } from '@/types'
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

    navigate('/reservas', {
      state: {
        selectedService: service,
        serviceId,
      },
    })
  }

  return (
    <article
      data-testid="service-card"
      className={`group relative isolate flex h-full flex-col overflow-hidden rounded-3xl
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
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src={service.image}
            alt={service.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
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

      <div className={`relative flex flex-1 flex-col p-6 ${hasImage ? '-mt-8' : ''}`}>
        {/* Encabezado: icono + categoría + número */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl
            bg-gold/10 text-gold ring-1 ring-gold/30 transition-all duration-500
            group-hover:bg-gold group-hover:text-on-accent"
          >
            <Icon size={22} aria-hidden="true" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--gold-text)]">
            {label}
          </span>
          {ordinal && (
            <span aria-hidden="true" className="ml-auto font-mono text-sm text-[var(--text-muted)]">
              {ordinal}
            </span>
          )}
        </div>

        <h2
          title={service.name}
          className="mt-5 line-clamp-2 text-xl font-semibold leading-snug
          tracking-tight text-[var(--text-primary)] sm:text-[1.35rem]"
        >
          {service.name}
        </h2>
        <p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>

        {/* Chips */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)]
            bg-[var(--bg-primary)]/60 px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
          >
            <Clock size={13} className="text-gold" aria-hidden="true" />
            <span>{formatDuration(service)}</span>
          </span>
          {(service.leaguePoints ?? 0) > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-gold/40
              bg-gold/15 px-2.5 py-1 text-xs font-bold text-[var(--gold-text)] shadow-xs"
            >
              +{service.leaguePoints} pts
            </span>
          )}
          {!isAvailable && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25
              bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400"
            >
              <EyeOff size={13} aria-hidden="true" />
              Inactivo
            </span>
          )}
        </div>

        {/* Pie: precio + acción */}
        <div className="mt-auto pt-6">
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-gold/50
            via-[var(--border-color)] to-transparent"
          />
          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                Precio
              </p>
              <p className="mt-1 text-3xl font-bold leading-none tabular-nums text-[var(--gold-text)]">
                {formatPrice(service.price)}
              </p>
            </div>

            {!isAdmin &&
              (isAvailable ? (
                <button
                  type="button"
                  onClick={handleBook}
                  aria-label={`Reservar ${service.name}`}
                  className="group/btn inline-flex cursor-pointer items-center gap-2 rounded-full bg-gold
                  px-5 py-2.5 text-sm font-semibold text-on-accent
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
                  className="cursor-not-allowed rounded-full border border-[var(--border-color)]
                  bg-[var(--bg-card)] px-4 py-2 text-xs font-medium text-[var(--text-muted)]"
                >
                  No disponible
                </button>
              ))}
          </div>
        </div>

        {/* Acciones de Administrador */}
        {isAdmin && (
          <div className="mt-5 flex gap-2 border-t border-[var(--border-color)] pt-4 pointer-events-auto">
            <button
              type="button"
              onClick={() => onEdit?.(service)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-gold"
            >
              <Edit2 size={12} />
              Editar
            </button>
            <button
              type="button"
              onClick={() => onToggleActive?.(service)}
              disabled={isToggling}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl border py-2 text-xs font-semibold transition disabled:opacity-50 ${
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
