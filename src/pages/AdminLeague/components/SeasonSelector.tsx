import { useMemo } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'

interface SeasonSelectorProps {
  season: string
  onChange: (season: string) => void
}

function getRecentSeasons(): { value: string; label: string; isCurrent: boolean }[] {
  const seasons: { value: string; label: string; isCurrent: boolean }[] = []
  const now = new Date()

  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const value = `${year}-${month}`

    const monthName = d.toLocaleDateString('es-CO', {
      month: 'long',
      year: 'numeric',
    })
    const capitalized = monthName.charAt(0).toUpperCase() + monthName.slice(1)

    seasons.push({
      value,
      label: i === 0 ? `${capitalized} (Actual)` : capitalized,
      isCurrent: i === 0,
    })
  }

  return seasons
}

export function SeasonSelector({ season, onChange }: SeasonSelectorProps) {
  const seasons = useMemo(() => getRecentSeasons(), [])

  return (
    <div className="relative inline-flex items-center">
      <div className="pointer-events-none absolute left-3.5 flex items-center text-gold">
        <Calendar size={16} />
      </div>

      <select
        value={season}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Seleccionar temporada"
        className="cursor-pointer appearance-none rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 pl-10 pr-10 text-sm font-semibold text-[var(--text-primary)] shadow-xs transition hover:border-gold focus:border-gold focus:outline-none"
      >
        {seasons.map((s) => (
          <option key={s.value} value={s.value} className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">
            {s.label}
          </option>
        ))}
      </select>

      <div className="pointer-events-none absolute right-3 flex items-center text-[var(--text-muted)]">
        <ChevronDown size={16} />
      </div>
    </div>
  )
}

