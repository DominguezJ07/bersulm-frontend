import {
  Sparkles,
  CalendarDays,
  ArrowRight,
  Star,
  ChevronDown,
} from 'lucide-react'
import { HeroEffects } from '@/components/season'

interface HeroSectionProps {
  rating?: number | null
  onBook: () => void
  onSeeServices: () => void
  eyebrow?: string | null
  imageUrl?: string | null
}

export function HeroSection({
  rating,
  onBook,
  onSeeServices,
  eyebrow,
  imageUrl,
}: HeroSectionProps) {
  return (
    <section className="mobile-hero relative isolate min-h-[88dvh] overflow-hidden max-sm:min-h-0">
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}`}</style>

      {/* Imagen de fondo */}
      <img
        src={imageUrl ?? "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1920&q=80"}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        fetchPriority="high"
      />

      {/* Velo lateral y velo inferior para transición suave */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/20"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[var(--bg-primary)] to-transparent"
      />

      <HeroEffects />

      {/* Contenido */}
      <div className="mx-auto flex min-h-[88dvh] max-w-[var(--container-max)] flex-col justify-center px-[var(--page-px)] py-28 max-sm:min-h-0 max-sm:py-4 motion-safe:animate-[fadeUp_0.8s_ease-out_both]">
        {/* Etiqueta */}
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-black/30 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold backdrop-blur max-sm:px-2 max-sm:tracking-[0.12em]">
          <Sparkles size={14} />
          <span>{eyebrow ?? 'Barbería premium · Reserva en 1 minuto'}</span>
        </div>

        {/* Título principal */}
        <h1 className="mt-6 max-w-3xl max-sm:mt-2 text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Lo sublime va en el <span className="text-gold">corazón</span>
        </h1>

        {/* Subtítulo */}
        <p className="mt-6 max-w-xl text-lg max-sm:mt-2 max-sm:text-sm text-white/75">
          Vive una experiencia premium con cortes, barba y tratamientos diseñados para cada detalle.
        </p>

        {/* Botones */}
        <div className="mt-10 flex flex-col gap-3 max-sm:mt-3 max-sm:flex-row max-sm:flex-wrap max-sm:items-center max-sm:gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onBook}
            className="mobile-primary-action inline-flex items-center justify-center gap-2 rounded-full bg-gold px-8 max-sm:px-3 py-4 text-sm font-semibold text-on-accent shadow-[0_12px_30px_-8px_var(--accent-glow)] transition hover:brightness-110 active:scale-95"
          >
            <CalendarDays size={18} />
            <span>Reservar cita</span>
          </button>

          <button
            type="button"
            onClick={onSeeServices}
            className="mobile-secondary-action inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-8 max-sm:px-3 py-4 text-sm font-semibold text-white backdrop-blur transition hover:border-gold hover:text-gold"
          >
            <span>Ver servicios</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Reseñas / Calificación */}
        {typeof rating === 'number' && rating > 0 && (
          <div className="mt-10 flex items-center gap-3 text-sm max-sm:mt-3 max-sm:flex-wrap max-sm:gap-2 max-sm:text-xs text-white/70">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  className={
                    star <= Math.round(rating)
                      ? 'fill-gold text-gold'
                      : 'text-white/30'
                  }
                />
              ))}
            </div>
            <div>
              <strong className="text-white">{rating.toFixed(1)}</strong> en reseñas verificadas
            </div>
          </div>
        )}
      </div>

      {/* Indicador de scroll */}
      <div
        aria-hidden
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <ChevronDown className="animate-bounce text-white/60" size={24} />
      </div>
    </section>
  )
}
