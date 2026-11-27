import { useState } from 'react'
import { Package, Sparkles } from 'lucide-react'
import type { LeagueProduct } from '@/types/league'

interface ProductCardProps {
  product: LeagueProduct
}

export function ProductCard({ product }: ProductCardProps) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5 sm:p-4 shadow-sm transition hover:border-gold/40">
      <div className="space-y-3">
        {/* Imagen aspect-square o Placeholder con ícono Package */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]">
          {product.imageUrl && !imgError ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
              <Package size={36} className="text-gold/40" />
            </div>
          )}

          {/* Chip dorado con los puntos */}
          <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-xl border border-gold/40 bg-[var(--bg-secondary)]/90 backdrop-blur-xs px-2.5 py-1 text-xs font-extrabold text-gold shadow-sm">
            <Sparkles size={12} className="text-gold" />
            <span>+{product.points} pts</span>
          </div>
        </div>

        {/* Nombre y descripción (line-clamp-2) */}
        <div className="space-y-1">
          <h3 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] line-clamp-1" title={product.name}>
            {product.name}
          </h3>
          {product.description && (
            <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>
      </div>

      {/* Precio es-CO (solo lectura) */}
      <div className="mt-3 pt-2.5 border-t border-[var(--border-color)] flex items-center justify-between">
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          Precio en tienda
        </span>
        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] tabular-nums">
          ${Math.round(product.price).toLocaleString('es-CO')}
        </span>
      </div>
    </div>
  )
}

