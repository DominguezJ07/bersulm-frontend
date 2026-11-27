import { useMemo } from 'react'
import { Trophy, Calendar, Sparkles } from 'lucide-react'
import { useRoster } from '../../hooks/useRoster'

interface SpinResultProps {
  winnerName: string
  winnerCode?: string | null
  memberCode?: string | null
  prizeName: string
  spunAt?: string | null
  isTest?: boolean
}

function maskWinnerName(fullName: string): string {
  if (!fullName) return ''
  const clean = fullName.split('·')[0].trim()
  const parts = clean.split(/\s+/)
  if (parts.length === 1) return parts[0]
  const first = parts[0]
  const secondInitial = parts[1].charAt(0).toUpperCase()
  return `${first} ${secondInitial}.`
}

function formatFullDateTime(dateStr?: string | null): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return ''
    return d.toLocaleString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export function SpinResult({
  winnerName,
  winnerCode,
  memberCode,
  prizeName,
  spunAt,
  isTest = false,
}: SpinResultProps) {
  const { participants } = useRoster()

  // Buscar el código del ganador si no se pasa explícitamente
  const resolvedCode = useMemo(() => {
    if (winnerCode) return winnerCode
    if (memberCode) return memberCode

    const match = winnerName.match(/·\s*(BS\w+)/i)
    if (match) return match[1]

    const rawName = winnerName.split('·')[0].trim().toLowerCase()
    const found = participants.find(
      (p) => p.name.trim().toLowerCase() === rawName && p.memberCode
    )
    return found?.memberCode || null
  }, [winnerCode, memberCode, winnerName, participants])

  const cleanWinnerName = useMemo(() => {
    return winnerName.split('·')[0].trim()
  }, [winnerName])

  const maskedName = maskWinnerName(winnerName)
  const formattedDate = formatFullDateTime(spunAt)

  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-gold/40 bg-[var(--bg-secondary)] p-6 sm:p-8 text-center shadow-xl shadow-gold/15 motion-safe:animate-fade-in">
      <span
        aria-hidden
        className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-3xl pointer-events-none"
      />

      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 text-gold mb-4 border border-gold/30">
        <Trophy size={40} className="animate-pulse" />
      </div>

      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gold/80">
        Ganador del sorteo
      </span>

      <h3 className="mt-2 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
        {cleanWinnerName}
        {resolvedCode && (
          <span className="ml-2 font-mono text-2xl font-bold text-[var(--gold-text)] sm:text-3xl">
            · {resolvedCode}
          </span>
        )}
      </h3>

      <p className="mt-2 text-lg font-semibold text-[var(--gold-text)] sm:text-xl">
        ganó {prizeName}
      </p>

      {formattedDate && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Calendar size={13} className="text-gold/70" />
          <span>Giro realizado el {formattedDate}</span>
        </div>
      )}

      {/* Aviso de máscara para clientes */}
      <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/80 p-3 text-xs text-[var(--text-secondary)] shadow-sm">
        <div className="flex items-center justify-center gap-2">
          <Sparkles size={14} className="text-gold shrink-0" />
          <span>
            Los clientes ven:{' '}
            <strong className="font-bold text-[var(--text-primary)] text-sm">
              {maskedName}
            </strong>
          </span>
        </div>
      </div>

      {/* Chip de prueba */}
      {isTest && (
        <div className="mt-4">
          <span className="inline-block rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-400">
            Sorteo de prueba — no visible para clientes
          </span>
        </div>
      )}
    </div>
  )
}
