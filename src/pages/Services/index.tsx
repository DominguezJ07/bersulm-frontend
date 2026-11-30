import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Plus } from 'lucide-react'
import { useServices } from '@/hooks/useServices'
import { useAuth } from '@/hooks/useAuth'
import { ServicesGrid } from '@/components/services'
import { useServicesAdmin } from './hooks/useServicesAdmin'
import { ServiceFormModal } from './components/ServiceFormModal'

const categories = [
  { label: 'Todos', value: 'todos' },
  { label: 'Corte', value: 'corte' },
  { label: 'Barba', value: 'barba' },
  { label: 'Color', value: 'color' },
  { label: 'Extra', value: 'extra' },
]

export default function Services() {
  const [activeFilter, setActiveFilter] = useState('todos')
  const { data: services = [], isLoading, error } = useServices()

  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const admin = useServicesAdmin(isAdmin)

  const displayServices = isAdmin ? admin.allServices : services

  const filteredServices =
    activeFilter === 'todos'
      ? displayServices
      : displayServices.filter((s) => s.category === activeFilter)

  return (
    <>
      <Helmet>
        <title>Servicios | BERSULM</title>
        <meta name="description" content="Descubre nuestros servicios premium de barbería: cortes clásicos, modernos, barba, coloración y tratamientos capilares." />
      </Helmet>
      <main className="min-h-dvh bg-[var(--bg-primary)] px-6 py-10 max-sm:py-5 text-[var(--text-primary)] sm:px-8">
      <div className="mx-auto max-w-[var(--container-max)]">
        <header className="mb-10 max-sm:mb-5">
          <p className="text-sm uppercase tracking-[0.35em] text-gold">Servicios</p>
          <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">Nuestros Servicios</h1>
          <p className="mt-4 max-w-2xl text-lg max-sm:mt-2 max-sm:text-base text-gold">
            Elige el servicio perfecto para tu estilo y disfruta de una experiencia premium en BERSULM.
          </p>
          {isAdmin && (
            <button
              onClick={admin.openCreate}
              className="mobile-primary-action mt-6 flex items-center gap-2 rounded-full max-sm:mt-3
                bg-gold px-6 py-3 text-sm font-semibold
                text-on-accent transition hover:brightness-110"
            >
              <Plus size={16} />
              Nuevo Servicio
            </button>
          )}
        </header>

        <div className="flex flex-wrap gap-3 max-sm:gap-2">
          {categories.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => setActiveFilter(category.value)}
              className={`mobile-secondary-action rounded-full px-5 py-3 max-sm:px-3 text-sm font-semibold transition duration-300 ${
                activeFilter === category.value
                  ? 'bg-gold text-on-accent'
                  : 'border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-gold hover:text-[var(--text-primary)]'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="mt-10 max-sm:mt-5">
          <ServicesGrid
            services={filteredServices}
            isLoading={isLoading}
            error={error}
            isAdmin={isAdmin}
            onEdit={admin.openEdit}
            onToggleActive={admin.handleToggleActive}
            togglingId={admin.togglingId}
          />
        </div>
      </div>

      {isAdmin && (
        <ServiceFormModal
          isOpen={admin.isModalOpen}
          editingService={admin.editingService}
          isSubmitting={admin.isSubmitting}
          onClose={admin.closeModal}
          onSubmit={admin.handleSubmit}
        />
      )}
    </main>
    </>
  )
}
