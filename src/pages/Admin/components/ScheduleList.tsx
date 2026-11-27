import { useState } from 'react'
import { Calendar, Trash2, Check, X, Sparkles } from 'lucide-react'
import type { ThemeSchedule, Theme } from '@/types/appearance'

interface ScheduleListProps {
  schedules: ThemeSchedule[]
  themes: Theme[]
  onDelete: (id: string) => Promise<void>
  onLoadSuggested: (year: number) => Promise<void>
  isSuggesting?: boolean
  isDeleting?: boolean
}

function formatDateRange(startsAt: string, endsAt: string): string {
  try {
    const s = new Date(startsAt).toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    const e = new Date(endsAt).toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    return `${s} — ${e}`
  } catch {
    return `${startsAt} — ${endsAt}`
  }
}

export function ScheduleList({
  schedules,
  themes,
  onDelete,
  onLoadSuggested,
  isSuggesting = false,
  isDeleting = false,
}: ScheduleListProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const currentYear = new Date().getFullYear()

  const getThemeName = (themeKey: string) => {
    return themes.find((t) => t.key === themeKey)?.name || themeKey
  }

  const handleDelete = async (id: string) => {
    await onDelete(id)
    setConfirmingId(null)
  }

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6">
      {/* Header con botón para cargar sugeridos */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Calendario de temas programados
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Los temas se activarán automáticamente durante los periodos definidos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLoadSuggested(currentYear)}
          disabled={isSuggesting}
          className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sparkles size={14} />
          {isSuggesting
            ? 'Cargando calendario...'
            : `Cargar calendario sugerido ${currentYear}`}
        </button>
      </div>

      {/* Lista de programaciones */}
      <div className="mt-5 space-y-2.5">
        {schedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] py-8 text-center">
            <Calendar
              size={28}
              className="mb-2 text-[var(--text-muted)] opacity-50"
            />
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              No hay programaciones registradas
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Puedes programar un tema individualmente o cargar el calendario sugerido anual.
            </p>
          </div>
        ) : (
          schedules.map((schedule) => {
            const themeName = getThemeName(schedule.themeKey)
            const isConfirming = confirmingId === schedule._id

            return (
              <div
                key={schedule._id}
                className="flex flex-col gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3.5 transition sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">
                      {themeName}
                    </span>
                    {schedule.label && (
                      <span className="truncate rounded-md bg-[var(--bg-tertiary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                        {schedule.label}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Calendar size={13} className="shrink-0" />
                    <span>{formatDateRange(schedule.startsAt, schedule.endsAt)}</span>
                  </p>
                </div>

                {/* Acciones */}
                <div className="flex items-center self-end sm:self-center">
                  {isConfirming ? (
                    <div className="flex items-center gap-1.5 rounded-lg bg-[var(--bg-tertiary)] p-1">
                      <span className="px-2 text-xs text-[var(--text-secondary)]">
                        ¿Eliminar?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(schedule._id)}
                        disabled={isDeleting}
                        aria-label={`Confirmar eliminar programación de ${themeName}`}
                        className="rounded p-1 text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        aria-label="Cancelar eliminación"
                        className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--text-primary)]/10 transition"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(schedule._id)}
                      aria-label={`Eliminar programación de ${themeName}`}
                      className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
