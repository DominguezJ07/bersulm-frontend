import { useState, useEffect } from 'react'
import { Sparkles, RotateCcw, Calendar, X, Clock, Palette } from 'lucide-react'
import { useAppearanceAdmin } from '../hooks/useAppearanceAdmin'
import { ThemePreviewCard } from './ThemePreviewCard'
import { ScheduleList } from './ScheduleList'
import { PreviewBar } from './PreviewBar'
import type { Theme } from '@/types/appearance'

type DurationOption = 'indefinite' | 'today' | 'week' | 'custom'

function getTodayString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getSourceLabel(source?: string): string {
  switch (source) {
    case 'manual':
      return 'Activado manualmente'
    case 'schedule':
      return 'Programado'
    case 'default':
    default:
      return 'Tema por defecto'
  }
}

export function AppearanceManager() {
  const {
    themes,
    schedules,
    activeTheme,
    isPreview,
    setPreview,
    clearPreview,
    isLoading,
    themesError,
    isActivating,
    isResetting,
    isScheduling,
    isSuggesting,
    isDeletingSchedule,
    activate,
    resetToAuto,
    createSchedule,
    createSuggested,
    deleteSchedule,
  } = useAppearanceAdmin()

  // Diálogos
  const [activatingTheme, setActivatingTheme] = useState<Theme | null>(null)
  const [durationOption, setDurationOption] = useState<DurationOption>('today')
  const [customDate, setCustomDate] = useState<string>('')

  const [schedulingTheme, setSchedulingTheme] = useState<Theme | null>(null)
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [scheduleLabel, setScheduleLabel] = useState<string>('')

  // Cleanup de vista previa al desmontar
  useEffect(() => {
    return () => {
      clearPreview()
    }
  }, [clearPreview])

  // Manejo de tecla Escape para modales
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivatingTheme(null)
        setSchedulingTheme(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleOpenActivate = (theme: Theme) => {
    setActivatingTheme(theme)
    setDurationOption('today')
    setCustomDate('')
  }

  const handleConfirmActivate = async () => {
    if (!activatingTheme) return

    let until: string | null = null
    if (durationOption === 'today') {
      const d = new Date()
      d.setHours(23, 59, 59, 999)
      until = d.toISOString()
    } else if (durationOption === 'week') {
      const d = new Date()
      d.setDate(d.getDate() + 7)
      d.setHours(23, 59, 59, 999)
      until = d.toISOString()
    } else if (durationOption === 'custom') {
      if (!customDate) return
      const [year, month, day] = customDate.split('-').map(Number)
      const d = new Date(year, month - 1, day, 23, 59, 59, 999)
      until = d.toISOString()
    }

    await activate({ themeKey: activatingTheme.key, until })
    setActivatingTheme(null)
    clearPreview()
  }

  const handleOpenSchedule = (theme: Theme) => {
    setSchedulingTheme(theme)
    const today = getTodayString()
    setStartDate(today)
    setEndDate(today)
    setScheduleLabel('')
  }

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!schedulingTheme || !startDate || !endDate) return

    await createSchedule({
      themeKey: schedulingTheme.key,
      label: scheduleLabel.trim() || undefined,
      startDate,
      endDate,
    })
    setSchedulingTheme(null)
  }

  const todayStr = getTodayString()
  const validUntilFormatted = activeTheme?.validUntil
    ? new Date(activeTheme.validUntil).toLocaleString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  return (
    <div className="space-y-6">
      {/* Título de la sección */}
      <div>
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-gold" />
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Apariencia de temporada
          </h2>
        </div>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Cambia los colores y el anuncio de la app para cada fecha especial.
        </p>
      </div>

      {/* a) Estado actual */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
            Tema activo actualmente
          </span>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h3 className="text-lg font-bold text-gold">
              {activeTheme?.name || 'Cargando...'}
            </h3>
            <span className="rounded-full bg-[var(--bg-card)] px-3 py-0.5 text-xs font-semibold text-[var(--text-secondary)] border border-[var(--border-color)]">
              {getSourceLabel(activeTheme?.source)}
            </span>
            {validUntilFormatted && (
              <span className="text-xs text-[var(--text-muted)]">
                hasta el {validUntilFormatted}
              </span>
            )}
          </div>
          {activeTheme?.decor?.announcement && (
            <p className="mt-2 text-xs italic text-[var(--text-secondary)]">
              "{activeTheme.decor.announcement}"
            </p>
          )}
        </div>

        {activeTheme?.source === 'manual' && (
          <button
            type="button"
            onClick={() => resetToAuto()}
            disabled={isResetting}
            className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-gold hover:text-gold disabled:opacity-50 sm:self-center"
          >
            <RotateCcw size={14} className={isResetting ? 'animate-spin' : ''} />
            {isResetting ? 'Restableciendo...' : 'Volver a automático'}
          </button>
        )}
      </div>

      {/* b) Galería de temas */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Temas disponibles
        </h3>
        {themesError ? (
          <div className="rounded-2xl bg-red-500/10 p-4 text-sm text-red-400">
            {(themesError as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message ||
              (themesError as { message?: string })?.message ||
              'No se pudieron cargar los temas'}
          </div>
        ) : isLoading && themes.length === 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-3xl bg-[var(--bg-tertiary)]"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {themes.map((theme) => (
              <ThemePreviewCard
                key={theme.key}
                theme={theme}
                isActive={activeTheme?.key === theme.key && !isPreview}
                onPreview={(t) =>
                  setPreview({ ...t, source: 'manual', validUntil: null })
                }
                onActivate={handleOpenActivate}
                onSchedule={handleOpenSchedule}
              />
            ))}
          </div>
        )}
      </div>

      {/* e) Calendario de temas programados */}
      <ScheduleList
        schedules={schedules}
        themes={themes}
        onDelete={deleteSchedule}
        onLoadSuggested={async (year) => {
          await createSuggested(year)
        }}
        isSuggesting={isSuggesting}
        isDeleting={isDeletingSchedule}
      />

      {/* f) Barra de Vista Previa */}
      {isPreview && activeTheme && (
        <PreviewBar
          themeName={activeTheme.name}
          onActivate={() => handleOpenActivate(activeTheme)}
          onExit={clearPreview}
        />
      )}

      {/* c) Diálogo de Activar Tema */}
      {activatingTheme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="activate-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivatingTheme(null)
          }}
          className="modal-viewport modal-sheet fixed inset-0 z-[80] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4"
        >
          <div className="w-full max-w-md rounded-t-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)]">
              <div>
                <h3
                  id="activate-dialog-title"
                  className="text-lg font-semibold text-[var(--text-primary)]"
                >
                  Activar tema: {activatingTheme.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Selecciona la duración de la activación manual.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivatingTheme(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
              >
                <X size={18} />
              </button>
            </div>

            {/* Opciones de duración */}
            <div className="mt-5 space-y-2.5">
              <label
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                  durationOption === 'today'
                    ? 'border-gold bg-gold/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="duration"
                    value="today"
                    checked={durationOption === 'today'}
                    onChange={() => setDurationOption('today')}
                    className="accent-gold"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Hoy
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Hasta las 23:59 de hoy
                    </p>
                  </div>
                </div>
                <Clock size={16} className="text-gold" />
              </label>

              <label
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                  durationOption === 'week'
                    ? 'border-gold bg-gold/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="duration"
                    value="week"
                    checked={durationOption === 'week'}
                    onChange={() => setDurationOption('week')}
                    className="accent-gold"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      1 semana
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Por los próximos 7 días
                    </p>
                  </div>
                </div>
                <Calendar size={16} className="text-gold" />
              </label>

              <label
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                  durationOption === 'indefinite'
                    ? 'border-gold bg-gold/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="duration"
                    value="indefinite"
                    checked={durationOption === 'indefinite'}
                    onChange={() => setDurationOption('indefinite')}
                    className="accent-gold"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Hasta que lo cambie
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Sin fecha límite automática
                    </p>
                  </div>
                </div>
                <Sparkles size={16} className="text-gold" />
              </label>

              <label
                className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-3.5 transition ${
                  durationOption === 'custom'
                    ? 'border-gold bg-gold/10 text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="duration"
                    value="custom"
                    checked={durationOption === 'custom'}
                    onChange={() => setDurationOption('custom')}
                    className="accent-gold"
                  />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Hasta una fecha
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Selecciona el día de finalización (23:59)
                    </p>
                  </div>
                </div>

                {durationOption === 'custom' && (
                  <input
                    type="date"
                    min={todayStr}
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-gold"
                  />
                )}
              </label>
            </div>

            {/* Acciones */}
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setActivatingTheme(null)}
                className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmActivate}
                disabled={
                  isActivating || (durationOption === 'custom' && !customDate)
                }
                className="flex-1 rounded-xl bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
              >
                {isActivating ? 'Activando...' : 'Confirmar activación'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* d) Diálogo de Programar Tema */}
      {schedulingTheme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSchedulingTheme(null)
          }}
          className="modal-viewport modal-sheet fixed inset-0 z-[80] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4"
        >
          <div className="w-full max-w-md rounded-t-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-color)]">
              <div>
                <h3
                  id="schedule-dialog-title"
                  className="text-lg font-semibold text-[var(--text-primary)]"
                >
                  Programar tema: {schedulingTheme.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Establece el rango de fechas en que se aplicará automáticamente.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSchedulingTheme(null)}
                className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmSchedule} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Fecha de inicio
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Fecha de fin
                </label>
                <input
                  type="date"
                  required
                  min={startDate || todayStr}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  Etiqueta opcional
                </label>
                <input
                  type="text"
                  placeholder="ej. Temporada navideña 2026"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-gold"
                />
              </div>

              <div className="mt-6 flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSchedulingTheme(null)}
                  className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isScheduling || !startDate || !endDate}
                  className="flex-1 rounded-xl bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110 disabled:opacity-50"
                >
                  {isScheduling ? 'Programando...' : 'Guardar programación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
