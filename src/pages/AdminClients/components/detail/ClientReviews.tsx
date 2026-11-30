import { Star, MessageSquare, Trash2 } from 'lucide-react'
import type { ClientReviewDetail } from '@/types/adminUsers'
import { formatShortDate } from '@/lib/dates'
import { useDeleteReview } from '@/hooks/useReviews'

interface ClientReviewsProps {
  reviews: ClientReviewDetail[]
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  approved: {
    label: 'Aprobada',
    className: 'border-green-500/30 bg-green-500/10 text-green-400',
  },
  pending: {
    label: 'Pendiente',
    className: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  },
  rejected: {
    label: 'Rechazada',
    className: 'border-red-500/30 bg-red-500/10 text-red-400',
  },
}

export function ClientReviews({ reviews }: ClientReviewsProps) {
  const { deleteReview, isDeleting } = useDeleteReview()

  if (!reviews || reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-xs text-[var(--text-muted)] space-y-1.5">
        <MessageSquare size={32} className="mx-auto text-gold/30" />
        <p className="font-semibold text-sm text-[var(--text-secondary)]">
          Sin reseñas registradas
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          El cliente aún no ha escrito ninguna reseña de sus servicios.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {reviews.map((rev) => {
        const statusConfig =
          STATUS_CONFIG[rev.status] || {
            label: rev.status,
            className: 'border-zinc-500/30 bg-zinc-500/10 text-zinc-400',
          }

        const rating = Math.max(1, Math.min(5, rev.rating || 5))

        return (
          <div
            key={rev._id}
            className="space-y-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 shadow-sm"
          >
            {/* Cabecera de la reseña: Estrellas, fecha y chip de estado */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={
                        i < rating
                          ? 'fill-gold text-gold'
                          : 'fill-transparent text-[var(--text-muted)] opacity-40'
                      }
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  {rating}.0
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">
                  {formatShortDate(rev.createdAt)}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusConfig.className}`}
                >
                  {statusConfig.label}
                </span>
              </div>
            </div>

            {/* Contenido del comentario */}
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap">
              {rev.comment ? `"${rev.comment}"` : <em>Sin texto adicional.</em>}
            </p>
            <button
              type="button"
              onClick={() => deleteReview(rev._id)}
              disabled={isDeleting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:opacity-50"
            >
              <Trash2 size={13} aria-hidden="true" />
              Eliminar
            </button>
          </div>
        )
      })}
    </div>
  )
}
