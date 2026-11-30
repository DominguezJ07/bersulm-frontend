import { BadgeCheck, MessageSquareQuote, Quote, Star } from 'lucide-react'

export interface Review {
  _id: string
  rating: number
  comment: string
  authorName?: string
  authorAvatar?: string | null
}

interface TestimonialsSectionProps {
  reviews: Review[]
  avgRating: number | null
  onBook: () => void
}

export function TestimonialsSection({
  reviews,
  avgRating,
  onBook,
}: TestimonialsSectionProps) {
  if (reviews.length === 0) {
    return (
      <section className="py-24 max-sm:py-2.5">
        <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-[var(--border-color)] p-10 text-center">
            <MessageSquareQuote size={32} className="mx-auto text-gold" />
            <h2 className="mt-4 text-2xl font-semibold text-[var(--text-primary)]">
              Sé el primero en opinar
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Reserva tu cita y cuéntanos cómo te fue.
            </p>
            <button
              type="button"
              onClick={onBook}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-on-accent transition hover:brightness-110"
            >
              Reservar cita
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Izquierda */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold-text)]">
              Opiniones
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
              Lo que dicen nuestros clientes
            </h2>
            {avgRating && (
              <div className="mt-6">
                <span className="text-6xl font-bold tabular-nums text-[var(--gold-text)]">
                  {avgRating.toFixed(1)}
                </span>
                <div
                  className="mt-3 flex items-center gap-1"
                  aria-label={`${avgRating.toFixed(1)} de 5 estrellas`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className={
                        star <= Math.round(avgRating)
                          ? 'fill-gold text-gold'
                          : 'text-[var(--border-color)]'
                      }
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Promedio de reseñas verificadas
                </p>
              </div>
            )}
          </div>

          {/* Derecha: máx. 4 reseñas reales */}
          <div className="grid gap-4 sm:grid-cols-2">
            {reviews.slice(0, 4).map((review) => {
              const authorInitial = review.authorName?.[0]?.toUpperCase() || 'C'
              return (
                <figure
                  key={review._id}
                  className="flex min-w-0 flex-col rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <Quote size={22} className="text-gold/60 max-sm:size-4" />
                    <div
                      className="flex gap-1"
                      aria-label={`${review.rating} de 5 estrellas`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={15}
                          className={
                            star <= review.rating
                              ? 'fill-gold text-gold'
                              : 'text-[var(--border-color)]'
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed text-[var(--text-primary)] line-clamp-5 wrap-anywhere">
                    "{review.comment}"
                  </blockquote>

                  <figcaption className="mt-5 flex items-center gap-3 border-t border-[var(--border-color)] pt-4">
                    {review.authorAvatar ? (
                      <img
                        src={review.authorAvatar}
                        alt={review.authorName || 'Avatar'}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-sm font-bold text-gold">
                        {authorInitial}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {review.authorName || 'Cliente BERSULM'}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                        <BadgeCheck size={13} className="text-gold" />
                        Cliente verificado
                      </p>
                    </div>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
