import { useId, useState } from 'react'
import { ChevronDown, Trophy } from 'lucide-react'

interface LatestWinnerCardProps {
  prizeName: string
  winnerDisplayName: string
  spunAt?: string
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
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()
  const relativeTime = spunAt ? formatRelativeTime(spunAt) : ''
  const code = winnerDisplayName.match(/ · (BS\d+)$/)?.[1]
  const name = code ? winnerDisplayName.slice(0, -(code.length + 3)) : winnerDisplayName

  return (
    <article className="rounded-2xl border border-gold/40 bg-[var(--bg-secondary)] p-3 sm:p-4">
      <div className="flex min-w-0 items-start gap-2.5">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-gold/15">
          <Trophy className="size-4 text-gold" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold" title={winnerDisplayName}>
            Ganador: {name}{code && <> · <span className="font-mono text-[var(--gold-text)]">{code}</span></>}
          </h2>
          <p className="truncate text-xs text-[var(--text-secondary)]" title={prizeName}>
            {prizeName}
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((open) => !open)}
        className="mt-1 ml-[2.625rem] inline-flex items-center gap-1 rounded py-1 text-xs font-semibold text-[var(--gold-text)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        {expanded ? 'Ocultar detalles' : 'Ver detalles'}
        <ChevronDown className={expanded ? 'size-3.5 rotate-180' : 'size-3.5'} aria-hidden="true" />
      </button>
      <div id={detailsId} hidden={!expanded} className="mt-2 space-y-2 border-t border-[var(--border-color)] pt-3">
        {expanded && (
          <>
            <p className="wrap-anywhere text-sm font-semibold">
              {name}{code && <> · <span className="font-mono text-[var(--gold-text)]">{code}</span></>}
            </p>
            <p className="wrap-anywhere text-sm text-[var(--text-secondary)]">Ganó {prizeName}</p>
            {relativeTime && <p className="text-xs text-[var(--text-muted)]">{relativeTime}</p>}
            {prizeImage && (
              <img
                src={prizeImage}
                alt={prizeName}
                className="max-h-48 max-w-full rounded-xl border border-[var(--border-color)] object-contain"
              />
            )}
          </>
        )}
      </div>
    </article>
  )
}
