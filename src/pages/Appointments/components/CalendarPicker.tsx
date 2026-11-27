import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getMonthDays, isPastDay } from '@/lib/format'

const WEEKDAYS = [
  { short: 'L', full: 'Lunes' },
  { short: 'M', full: 'Martes' },
  { short: 'X', full: 'Miércoles' },
  { short: 'J', full: 'Jueves' },
  { short: 'V', full: 'Viernes' },
  { short: 'S', full: 'Sábado' },
  { short: 'D', full: 'Domingo' },
]

export interface CalendarPickerProps {
  calendarMonth: Date
  selectedDate: Date | null
  onMonthChange: (date: Date) => void
  onDateSelect: (date: Date) => void
}

export function CalendarPicker({
  calendarMonth,
  selectedDate,
  onMonthChange,
  onDateSelect,
}: CalendarPickerProps) {
  const calendarDays = getMonthDays(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
  )

  const today = new Date()
  const isPastOrCurrentMonth =
    calendarMonth.getFullYear() < today.getFullYear() ||
    (calendarMonth.getFullYear() === today.getFullYear() &&
      calendarMonth.getMonth() <= today.getMonth())

  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()

  const isSelected = (date: Date) =>
    Boolean(
      selectedDate &&
        date.getDate() === selectedDate.getDate() &&
        date.getMonth() === selectedDate.getMonth() &&
        date.getFullYear() === selectedDate.getFullYear(),
    )

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
      {/* Cabecera */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold capitalize text-[var(--text-primary)]">
            {calendarMonth.toLocaleString('es-CO', {
              month: 'long',
              year: 'numeric',
            })}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">Elige un día</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Mes anterior"
            disabled={isPastOrCurrentMonth}
            onClick={() =>
              onMonthChange(
                new Date(
                  calendarMonth.getFullYear(),
                  calendarMonth.getMonth() - 1,
                  1,
                ),
              )
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] text-gold transition hover:border-gold disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Mes siguiente"
            onClick={() =>
              onMonthChange(
                new Date(
                  calendarMonth.getFullYear(),
                  calendarMonth.getMonth() + 1,
                  1,
                ),
              )
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-color)] text-gold transition hover:border-gold disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Días de la semana */}
      <div className="mt-5 grid grid-cols-7 text-center text-[11px] font-medium uppercase text-[var(--text-muted)]">
        {WEEKDAYS.map((day) => (
          <span key={day.short} aria-label={day.full}>
            {day.short}
          </span>
        ))}
      </div>

      {/* Días */}
      <div className="mt-2 grid grid-cols-7 gap-1">
        {calendarDays.map((date, index) => {
          if (!date) {
            return <span key={`empty-${index}`} />
          }

          const past = isPastDay(date)
          const selected = isSelected(date)
          const currentDay = isToday(date)

          let stateStyles = 'text-[var(--text-primary)] hover:bg-gold/10 hover:text-gold cursor-pointer'
          if (past) {
            stateStyles = 'text-[var(--text-muted)] opacity-40 cursor-not-allowed'
          } else if (selected) {
            stateStyles = 'bg-gold font-semibold text-on-accent shadow-[0_6px_16px_-4px_var(--accent-glow)] cursor-pointer'
          } else if (currentDay) {
            stateStyles = 'font-semibold text-gold ring-1 ring-gold/60 hover:bg-gold/10 cursor-pointer'
          }

          return (
            <button
              key={date.toISOString()}
              type="button"
              disabled={past}
              onClick={() => !past && onDateSelect(date)}
              aria-label={date.toLocaleDateString('es-CO', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
              aria-pressed={selected}
              className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm tabular-nums transition ${stateStyles}`}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
export default CalendarPicker
