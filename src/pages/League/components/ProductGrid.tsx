import { getApiErrorMessage } from '@/lib/apiError'
import { ShoppingBag, RotateCw } from 'lucide-react'
import type { LeagueProduct } from '@/types/league'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products?: LeagueProduct[]
  isLoading?: boolean
  error?: unknown
  onRetry?: () => void
}

export function ProductGrid({
  products = [],
  isLoading,
  error,
  onRetry,
}: ProductGridProps) {
  return (
    <section id="productos-liga" aria-labelledby="products-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-gold" />
            <h2 id="products-heading" className="text-xl font-bold text-[var(--text-primary)]">
              Productos y puntos
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Compra en la barbería y gana estos puntos
          </p>
        </div>

        {products.length > 0 && !isLoading && (
          <span className="text-xs font-semibold text-[var(--text-muted)] self-start sm:self-auto">
            {products.length} productos disponibles
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-2 sm:p-4 space-y-3 animate-pulse"
            >
              <div className="aspect-square w-full rounded-2xl bg-[var(--bg-tertiary)]" />
              <div className="h-4 w-28 max-w-full rounded bg-[var(--bg-tertiary)]" />
              <div className="h-3 w-36 max-w-full rounded bg-[var(--bg-tertiary)]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-2">
          <p role="alert" className="text-xs text-red-300">
            {getApiErrorMessage(error, 'No se pudieron cargar los productos de la tienda.')}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-400/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-400/30 transition"
            >
              <RotateCw size={13} />
              <span>Reintentar</span>
            </button>
          )}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-xs text-[var(--text-muted)]">
          Próximamente encontrarás aquí el catálogo de productos disponibles para sumar puntos.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}

