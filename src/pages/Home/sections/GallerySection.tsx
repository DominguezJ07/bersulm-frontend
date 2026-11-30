import { Plus } from 'lucide-react'
import { SectionHeading } from './SectionHeading'

export interface GalleryItemData {
  id?: string
  url: string
  label: string
  category: string
}

interface GallerySectionProps {
  items: GalleryItemData[]
  isLoading: boolean
  filter: string
  onFilterChange: (v: string) => void
  isAdmin: boolean
  onAddPhoto: () => void
  onManage: () => void
}

const filterCategories = [
  { value: 'todos', label: 'Todos' },
  { value: 'cortes', label: 'Cortes' },
  { value: 'barba', label: 'Barba' },
  { value: 'cejas', label: 'Cejas' },
]

export function GallerySection({
  items,
  isLoading,
  filter,
  onFilterChange,
  isAdmin,
  onAddPhoto,
  onManage,
}: GallerySectionProps) {
  const filteredItems = items.filter(
    (item) => filter === 'todos' || item.category === filter
  )

  const adminActions = isAdmin ? (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onAddPhoto}
        className="flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:brightness-110"
      >
        <Plus size={16} />
        Añadir foto
      </button>
      <button
        type="button"
        onClick={onManage}
        className="flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold/10"
      >
        Gestionar galería
      </button>
    </div>
  ) : undefined

  return (
    <section className="bg-[var(--bg-secondary)]/40 py-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <SectionHeading
          eyebrow="Galería"
          title="Nuestros estilos en acción"
          action={adminActions}
        />

        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {filterCategories.map((cat) => {
            const active = filter === cat.value
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => onFilterChange(cat.value)}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-gold text-on-accent'
                    : 'border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Rejilla uniforme */}
        <div className="mt-8 grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square min-w-0 sm:aspect-[4/3] animate-pulse rounded-2xl bg-[var(--bg-tertiary)]"
              />
            ))
          ) : filteredItems.length === 0 ? (
            <p className="col-span-full py-12 text-center text-[var(--text-secondary)]">
              Aún no hay fotos en esta categoría
            </p>
          ) : (
            filteredItems.map((image, index) => (
              <figure
                key={image.id ?? `${image.url}-${index}`}
                className="group relative aspect-square min-w-0 sm:aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--bg-tertiary)]"
              >
                <img
                  src={image.url}
                  alt={image.label}
                  loading="lazy"
                  className="h-full w-full max-w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/80 to-transparent p-1.5 text-[13px] font-semibold leading-tight text-white sm:p-4 sm:text-sm opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-sm:opacity-100 max-sm:translate-y-0">
                  <span className="line-clamp-2 wrap-anywhere">{image.label}</span>
                </figcaption>
              </figure>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
