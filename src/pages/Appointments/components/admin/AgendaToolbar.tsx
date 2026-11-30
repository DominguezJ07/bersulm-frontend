import { ChevronLeft, ChevronRight, Search } from 'lucide-react'

interface AgendaToolbarProps {
  date: string | null
  onPrevDay: () => void
  onNextDay: () => void
  onToday: () => void
  onPickDate: (v: string) => void
  onAllDates: () => void
  status: string
  onStatus: (v: string) => void
  q: string
  onQ: (v: string) => void
}

function formatSelectedDate(dateStr: string | null): string {
  if (!dateStr) return 'Todas las fechas'
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(d)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

const STATUS_OPTIONS = [
  { key: 'all', label: 'Todas' },
  { key: 'pending', label: 'Pendientes' },
  { key: 'confirmed', label: 'Confirmadas' },
  { key: 'completed', label: 'Completadas' },
  { key: 'cancelled', label: 'Canceladas' },
]

export function AgendaToolbar({
  date,
  onPrevDay,
  onNextDay,
  onToday,
  onPickDate,
  onAllDates,
  status,
  onStatus,
  q,
  onQ,
}: AgendaToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 xl:flex-row xl:items-center xl:justify-between">
      {/* Navegador de día */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-0.5">
          <button
            type="button"
            onClick={onPrevDay}
            aria-label="Día anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={onToday}
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:text-gold cursor-pointer"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={onNextDay}
            aria-label="Día siguiente"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <span className="text-sm font-semibold text-[var(--text-primary)] sm:px-1">
          {formatSelectedDate(date)}
        </span>

        <input
          type="date"
          value={date ?? ''}
          onChange={(e) => {
            if (e.target.value) onPickDate(e.target.value)
          }}
          aria-label="Seleccionar fecha"
          className="h-8 rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2 text-xs text-[var(--text-primary)] focus:border-gold focus:outline-none cursor-pointer"
        />

        <button
          type="button"
          onClick={onAllDates}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
            date === null
              ? 'bg-gold/15 text-gold font-semibold'
              : 'text-[var(--text-secondary)] hover:text-gold'
          }`}
        >
          Ver todas
        </button>
      </div>

      {/* Buscador y filtro de estado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Buscador */}
        <div className="relative w-full xl:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={q}
            onChange={(e) => onQ(e.target.value)}
            placeholder="Buscar cliente…"
            className="w-full rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
          />
        </div>

        {/* Filtro de estado segmentado */}
        <div className="max-w-full overflow-x-auto py-0.5">
          <div className="inline-flex rounded-full max-sm:flex-wrap max-sm:rounded-[14px] bg-[var(--bg-primary)] p-1">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onStatus(opt.key)}
                className={`mobile-secondary-action rounded-full px-3 max-sm:px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  status === opt.key
                    ? 'bg-gold text-on-accent'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
