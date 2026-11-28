import { Trophy } from 'lucide-react'

interface LatestWinnerCardProps {
  prizeName: string
  winnerDisplayName: string
  spunAt: string
  prizeImage?: string | null
}

function formatRelativeTime(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return ''
    const diffMs = Date.now() - d.getTime()
    const diffSec = Math.floor(diffMs / 1000)
    const diffMin = Math.floor(diffSec / 60)
    const diffHours = Math.floor(diffMin / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffDays <= 0) {
      if (diffHours <= 0) {
        if (diffMin <= 1) return 'hace un momento'
        return `hace ${diffMin} minutos`
      }
      return diffHours === 1 ? 'hace 1 hora' : `hace ${diffHours} horas`
    }
    return diffDays === 1 ? 'hace 1 día' : `hace ${diffDays} días`
  } catch {
    return ''
  }
}

export function LatestWinnerCard({
  prizeName,
  winnerDisplayName,
  spunAt,
  prizeImage,
}: LatestWinnerCardProps) {
  const relativeTime = formatRelativeTime(spunAt)

  return (
    <article className="rounded-3xl border-2 border-gold/40 bg-[var(--bg-secondary)] p-6 sm:p-8 text-center shadow-xl shadow-gold/10 motion-safe:animate-fade-in transition-all">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 sm:h-20 sm:w-20">
        <Trophy className="h-8 w-8 text-gold sm:h-10 sm:w-10" />
      </div>

      <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.3em] text-gold/80">
        Último ganador
      </span>

      <h3 className="mt-2 wrap-anywhere text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
        {winnerDisplayName}
      </h3>

      <p className="mt-2 wrap-anywhere text-lg font-semibold text-[var(--gold-text)] sm:text-xl">
        ganó {prizeName}
      </p>

      {relativeTime && (
        <p className="mt-1 text-xs text-[var(--text-muted)] sm:text-sm">
          {relativeTime}
        </p>
      )}

      {prizeImage && (
        <div className="mx-auto mt-6 max-w-xs overflow-hidden rounded-2xl border border-gold/20 shadow-lg sm:max-w-sm">
          <img
            src={prizeImage}
            alt={prizeName}
            className="aspect-square w-full object-cover"
          />
        </div>
      )}
    </article>
  )
}
