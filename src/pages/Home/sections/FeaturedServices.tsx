import { ArrowRight } from 'lucide-react'
import type { Service } from '@/types'
import { ServiceCard, ServiceCardSkeleton } from '@/components/services'
import { SectionHeading } from './SectionHeading'

interface FeaturedServicesProps {
  services: Service[]
  isLoading: boolean
  onSeeAll: () => void
}

export function FeaturedServices({
  services,
  isLoading,
  onSeeAll,
}: FeaturedServicesProps) {
  if (!isLoading && (!services || services.length === 0)) {
    return null
  }

  const displayedServices = services.slice(0, 3)

  return (
    <section id="servicios-section" className="py-24 max-sm:py-2.5 bg-[var(--bg-secondary)]/40">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <SectionHeading
          eyebrow="Servicios"
          title="Los favoritos de nuestros clientes"
          action={
            <button
              type="button"
              onClick={onSeeAll}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--gold-text)] hover:underline"
            >
              <span>Ver todos los servicios</span>
              <ArrowRight size={16} />
            </button>
          }
        />

        <div className="grid min-w-0 grid-cols-2 gap-2 sm:gap-6 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <ServiceCardSkeleton key={i} />
              ))
            : displayedServices.map((service, index) => (
                <ServiceCard
                  key={service._id || service.id || index}
                  service={service}
                  index={index}
                />
              ))}
        </div>
      </div>
    </section>
  )
}
