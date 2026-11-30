import { CalendarDays } from 'lucide-react'
import type { TimeSlot } from '@/types'

export interface TimeSlotPickerProps {
  slots: TimeSlot[]
  selectedTime: string
  loading: boolean
  error: string
  notice?: string
  onSelect: (time: string) => void
  selectedDate: Date | null
}

export function TimeSlotPicker({
  slots,
  selectedTime,
  loading,
  error,
  notice,
  onSelect,
  selectedDate,
}: TimeSlotPickerProps) {
  const now = new Date()
  const isSelectedDateToday = Boolean(
    selectedDate &&
      selectedDate.getDate() === now.getDate() &&
      selectedDate.getMonth() === now.getMonth() &&
      selectedDate.getFullYear() === now.getFullYear(),
  )

  const thresholdMinutes = now.getHours() * 60 + now.getMinutes() + 15

  const processedSlots = slots.map((s) => {
    const time = s.time || s.slot || ''
    const [hStr = '0', mStr = '0'] = time.split(':')
    const slotMinutes = parseInt(hStr, 10) * 60 + parseInt(mStr, 10)
    const isPastTime = isSelectedDateToday && slotMinutes <= thresholdMinutes
    const available = s.available !== false && !isPastTime

    return {
      ...s,
      time,
      available,
    }
  })

  const availableCount = processedSlots.filter((s) => s.available).length

  const morningSlots = processedSlots.filter((s) => {
    const h = parseInt(s.time.split(':')[0] || '0', 10)
    return h < 12
  })
  const afternoonSlots = processedSlots.filter((s) => {
    const h = parseInt(s.time.split(':')[0] || '0', 10)
    return h >= 12 && h < 18
  })
  const eveningSlots = processedSlots.filter((s) => {
    const h = parseInt(s.time.split(':')[0] || '0', 10)
    return h >= 18
  })

  const sections = [
    { title: 'Mañana', slots: morningSlots },
    { title: 'Tarde', slots: afternoonSlots },
    { title: 'Noche', slots: eveningSlots },
  ].filter((sec) => sec.slots.length > 0)

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Elige la hora
        </h3>
        {selectedDate && !loading && (
          <span className="text-xs text-[var(--text-muted)]">
            {availableCount} disponibles
          </span>
        )}
      </div>

      {/* Estado 1: Sin fecha seleccionada */}
      {!selectedDate && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] py-12 text-center">
          <CalendarDays size={28} className="text-gold opacity-60" aria-hidden="true" />
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Elige un día para ver los horarios
          </p>
        </div>
      )}

      {/* Estado 2: Cargando */}
      {selectedDate && loading && (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`slot-skeleton-${i}`}
              className="h-11 animate-pulse rounded-xl bg-[var(--bg-tertiary)]"
            />
          ))}
        </div>
      )}

      {notice && (
        <div role="alert" className="mt-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
          {notice}
        </div>
      )}

      {/* Estado 3: Error */}
      {selectedDate && !loading && error && (
        <div className="mt-4 rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Estado 4: Ningún slot disponible */}
      {selectedDate && !loading && !error && availableCount === 0 && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] py-12 text-center">
          <CalendarDays size={28} className="text-gold opacity-60" aria-hidden="true" />
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            No quedan horarios este día. Prueba con otra fecha.
          </p>
        </div>
      )}

      {/* Secciones de horarios y leyenda */}
      {selectedDate && !loading && !error && availableCount > 0 && (
        <>
          {sections.map((sec) => (
            <div key={sec.title}>
              <h4 className="mt-5 mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                {sec.title}
              </h4>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
                {sec.slots.map((s) => {
                  const isSelected = selectedTime === s.time
                  const isAvailable = s.available

                  let chipStyles =
                    'border-[var(--border-color)] bg-[var(--bg-primary)]/40 text-[var(--text-primary)] hover:border-gold hover:text-gold cursor-pointer'
                  if (isSelected) {
                    chipStyles = 'border-gold bg-gold text-on-accent cursor-pointer'
                  } else if (!isAvailable) {
                    chipStyles =
                      'border-transparent bg-transparent text-[var(--text-muted)] line-through opacity-40 cursor-not-allowed'
                  }

                  return (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!isAvailable}
                      aria-label={!isAvailable ? `${s.time} ocupado` : undefined}
                      aria-pressed={isSelected}
                      onClick={() => isAvailable && onSelect(s.time)}
                      className={`h-11 rounded-xl border text-sm font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${chipStyles}`}
                    >
                      {s.time}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Leyenda */}
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
              <span>Seleccionado</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="line-through opacity-60">No disponible</span>
          </div>
        </>
      )}
    </div>
  )
}
export default TimeSlotPicker
