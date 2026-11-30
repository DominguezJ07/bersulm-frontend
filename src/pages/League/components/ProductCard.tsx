import { Sparkles } from 'lucide-react'
import { ProductImage } from '@/components/ProductImage'
import type { LeagueProduct } from '@/types/league'

interface ProductCardProps {
  product: LeagueProduct
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2 sm:p-4 shadow-sm transition hover:border-gold/40">
      <div className="space-y-3">
        {/* Imagen aspect-square o Placeholder con ícono Package */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className="transition-transform duration-300 hover:scale-105"
            iconClassName="size-6 text-gold/40 sm:size-9"
          />

          {/* Chip dorado con los puntos */}
          <div className="absolute right-1 top-1 inline-flex max-w-full items-center gap-0.5 whitespace-nowrap sm:right-2.5 sm:top-2.5 sm:gap-1 rounded-xl border border-gold/40 bg-[var(--bg-secondary)]/90 backdrop-blur-xs px-1 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs font-extrabold text-gold shadow-sm">
            <Sparkles size={12} className="shrink-0 text-gold max-sm:size-2.5" />
            <span>+{product.points} pts</span>
          </div>
        </div>

        {/* Nombre y descripción (line-clamp-2) */}
        <div className="space-y-1">
          <h3 className="line-clamp-2 wrap-anywhere text-[13px] font-bold leading-tight text-[var(--text-primary)] sm:line-clamp-1 sm:text-sm" title={product.name}>
            {product.name}
          </h3>
          {product.description && (
            <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 wrap-anywhere leading-relaxed">
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* Precio es-CO (solo lectura) */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border-color)] flex min-w-0 flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          Precio en tienda
        </span>
        <span className="whitespace-nowrap text-xs sm:text-sm font-bold text-[var(--text-primary)] tabular-nums">
          ${Math.round(product.price).toLocaleString('es-CO')}
        </span>
      </div>
    </div>
  )
}

