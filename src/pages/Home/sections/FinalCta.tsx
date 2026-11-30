import { CalendarDays, Scissors } from 'lucide-react'

interface FinalCtaProps {
  onBook: () => void
}

export function FinalCta({ onBook }: FinalCtaProps) {
  return (
    <section className="px-[var(--page-px)] py-24 max-sm:py-2.5">
      <div className="mobile-card mobile-hero relative mx-auto max-w-[var(--container-max)] overflow-hidden rounded-[2rem] bg-gold px-8 py-16 text-center sm:px-16">
        <Scissors
          aria-hidden
          size={220}
          strokeWidth={1}
          className="pointer-events-none absolute -left-10 -top-10 rotate-12 max-sm:size-28 text-on-accent/10"
        />
        <Scissors
          aria-hidden
          size={180}
          strokeWidth={1}
          className="pointer-events-none absolute -bottom-12 -right-6 -rotate-12 max-sm:bottom-3 max-sm:right-3 max-sm:size-24 text-on-accent/10"
        />
        <h2 className="relative text-3xl font-semibold tracking-tight text-on-accent sm:text-5xl">
          ¿Listo para tu próximo corte?
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl max-sm:mt-2 text-on-accent/75">
          Elige tu horario en segundos y llega directo a tu silla.
        </p>
        <button
          type="button"
          onClick={onBook}
          className="mobile-primary-action relative mt-8 inline-flex max-sm:mt-3 items-center gap-2 rounded-full bg-surface-dark px-8 py-4 text-sm font-semibold text-gold transition hover:scale-[1.03] active:scale-95"
        >
          <CalendarDays size={18} />
          Reservar ahora
        </button>
      </div>
    </section>
  )
}
