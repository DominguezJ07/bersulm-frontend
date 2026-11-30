import { Scissors, AlertCircle } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiError'
import type { Service } from '@/types'
import { ServiceCard } from './ServiceCard'
import { ServiceCardSkeleton } from './ServiceCardSkeleton'

export interface ServicesGridProps {
  services: Service[]
  isLoading?: boolean
  error?: unknown
  skeletonCount?: number
  isAdmin?: boolean
  onEdit?: (service: Service) => void
  onToggleActive?: (service: Service) => void
  togglingId?: string | null
  onBook?: (service: Service) => void
  emptyMessage?: string
}

export function ServicesGrid({
  services,
  isLoading = false,
  error,
  skeletonCount = 8,
  isAdmin = false,
  onEdit,
  onToggleActive,
  togglingId = null,
  onBook,
  emptyMessage = 'No hay servicios disponibles en esta categoría.',
}: ServicesGridProps) {
  if (isLoading) {
    return (
      <div
        data-testid="services-grid-loading"
        className="grid min-w-0 grid-cols-2 gap-2 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4"
      >
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <ServiceCardSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div
        data-testid="services-grid-error"
        className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 p-6 sm:p-8 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-400">
          <AlertCircle size={22} />
        </div>
        <h3 className="mt-3 text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          Ocurrió un error al cargar los servicios
        </h3>
        <p className="mt-1 max-w-md text-xs sm:text-sm text-[var(--text-secondary)]">
          {getApiErrorMessage(error, 'Por favor, verifica tu conexión o intenta recargar la página en unos momentos.')}
        </p>
      </div>
    )
  }

  if (services.length === 0) {
    return (
      <div
        data-testid="services-grid-empty"
        className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 sm:p-12 text-center"
      >
        <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[var(--bg-card)] text-gold">
          <Scissors size={24} />
        </div>
        <h3 className="mt-3 text-base sm:text-lg font-semibold text-[var(--text-primary)]">
          No se encontraron servicios
        </h3>
        <p className="mt-1 max-w-sm text-xs sm:text-sm text-[var(--text-secondary)]">
          {emptyMessage}
        </p>
      </div>
    )
  }

  return (
    <div
      data-testid="services-grid"
      className="grid min-w-0 grid-cols-2 gap-2 sm:gap-6 lg:grid-cols-3 2xl:grid-cols-4"
    >
      {services.map((service, i) => {
        const serviceKey = service._id || service.id || service.name
        const isCurrentlyToggling = togglingId === (service._id || service.id)

        return (
          <ServiceCard
            key={serviceKey}
            service={service}
            isAdmin={isAdmin}
            onBook={onBook}
            onEdit={onEdit}
            onToggleActive={onToggleActive}
            isToggling={isCurrentlyToggling}
            index={i}
          />
        )
      })}
    </div>
  )
}
export default ServicesGrid
