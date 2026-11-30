import { Gift } from 'lucide-react'

interface RewardReadyBannerProps {
  onPlay: () => void
}

export function RewardReadyBanner({ onPlay }: RewardReadyBannerProps) {
  return (
    <div className="mobile-card mobile-hero relative overflow-hidden rounded-3xl bg-gold p-3 sm:p-8 text-on-accent">
      <Gift
        aria-hidden
        size={160}
        strokeWidth={1}
        className="pointer-events-none absolute -right-6 -bottom-8 rotate-12 opacity-15"
      />
      <div className="relative z-10 max-w-xl">
        <div className="flex items-center gap-3">
          <Gift size={28} className="motion-safe:animate-bounce shrink-0 max-sm:size-5" />
          <h2 className="text-2xl font-bold">¡Tu premio te espera!</h2>
        </div>
        <p className="mt-2 text-sm opacity-90 sm:text-base">
          Completaste 5 visitas. Toca una carta y descubre qué ganaste.
        </p>
        <button
          type="button"
          onClick={onPlay}
          className="mt-5 inline-flex items-center justify-center rounded-full bg-[var(--bg-primary)] px-6 py-3 text-sm font-bold text-[var(--gold-text)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          Jugar ahora
        </button>
      </div>
    </div>
  )
}
