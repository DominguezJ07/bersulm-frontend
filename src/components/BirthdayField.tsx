import { useId } from 'react'
import { daysInMonth, MONTHS_ES } from '@/lib/birthday'

export interface BirthdayValue {
  month: number
  day: number
}

interface BirthdayFieldProps {
  value?: BirthdayValue | null
  onChange: (value: BirthdayValue | null) => void
  error?: string
  disabled?: boolean
}

export function BirthdayField({
  value,
  onChange,
  error,
  disabled,
}: BirthdayFieldProps) {
  const monthId = useId()
  const dayId = useId()

  const month = value?.month ?? 0
  const day = value?.day ?? 0
  const maxDays = month ? daysInMonth(month) : 31
  const dayInvalid = Boolean(month && day && day > maxDays)

  const handleMonthChange = (newMonth: number) => {
    if (!newMonth) {
      onChange(null)
      return
    }
    const newDay = day ? Math.min(day, daysInMonth(newMonth)) : 0
    onChange(newDay ? { month: newMonth, day: newDay } : { month: newMonth, day: 0 })
  }

  const handleDayChange = (newDay: number) => {
    if (!month) return
    if (!newDay) {
      onChange({ month, day: 0 })
      return
    }
    onChange({ month, day: newDay })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor={monthId}
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Mes
          </label>
          <select
            id={monthId}
            value={month || ''}
            onChange={(e) => handleMonthChange(Number(e.target.value))}
            disabled={disabled}
            aria-invalid={!!error || dayInvalid}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">—</option>
            {MONTHS_ES.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={dayId}
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Día
          </label>
          <select
            id={dayId}
            value={day || ''}
            onChange={(e) => handleDayChange(Number(e.target.value))}
            disabled={disabled}
            aria-invalid={!!error || dayInvalid}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition focus:border-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">—</option>
            {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(error || dayInvalid) && (
        <p className="text-xs text-red-400">
          {error || `Este mes no tiene ${day} días`}
        </p>
      )}
    </div>
  )
}
