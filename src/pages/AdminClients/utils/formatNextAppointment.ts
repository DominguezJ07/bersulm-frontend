import { parseLocalDate } from '@/lib/dates'

export interface FormattedNextAppointment {
  text: string
  isTodayOrTomorrow: boolean
  isToday: boolean
  isTomorrow: boolean
}

export type NextAppointmentInput =
  | { date?: string | null; time?: string | null; serviceName?: string | null }
  | string
  | null
  | undefined

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
]

/**
 * Formatea una hora en formato 12 horas es-CO (ej. "3:30 p. m.", "10:00 a. m.").
 */
export function formatTime12h(timeStr?: string | null): string {
  if (!timeStr) return ''
  const trimmed = timeStr.trim()
  const [hStr, mStr] = trimmed.split(':')
  const h = parseInt(hStr, 10)
  const m = parseInt(mStr || '0', 10)
  if (isNaN(h)) return trimmed

  const period = h >= 12 ? 'p. m.' : 'a. m.'
  const h12 = h % 12 === 0 ? 12 : h % 12
  const mFormatted = m.toString().padStart(2, '0')
  return `${h12}:${mFormatted} ${period}`
}

/**
 * Formatea la próxima cita según las reglas de negocio de BERSULM:
 * - Hoy: "Hoy · 3:30 p. m."
 * - Mañana: "Mañana · 10:00 a. m."
 * - Próximos 6 días: "Jue 30 oct · 4:00 p. m."
 * - Más lejos: "12 nov · 4:00 p. m."
 */
export function formatNextAppointment(
  appt: NextAppointmentInput
): FormattedNextAppointment | null {
  if (!appt) return null

  let rawDate = ''
  let rawTime = ''

  if (typeof appt === 'string') {
    // Si viene como string ISO ej: "2026-10-30T16:00:00" o "2026-10-30 16:00"
    if (appt.includes('T')) {
      const [dPart, tPart] = appt.split('T')
      rawDate = dPart
      rawTime = tPart.slice(0, 5)
    } else if (appt.includes(' ')) {
      const [dPart, tPart] = appt.split(' ')
      rawDate = dPart
      rawTime = tPart.slice(0, 5)
    } else {
      rawDate = appt
    }
  } else if (typeof appt === 'object') {
    rawDate = appt.date || ''
    rawTime = appt.time || ''
  }

  if (!rawDate) return null

  const apptDate = parseLocalDate(rawDate)
  if (!apptDate) return null

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(
    apptDate.getFullYear(),
    apptDate.getMonth(),
    apptDate.getDate()
  )

  const diffMs = target.getTime() - today.getTime()
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  const isToday = diffDays === 0
  const isTomorrow = diffDays === 1
  const isTodayOrTomorrow = isToday || isTomorrow

  let dateLabel = ''
  if (isToday) {
    dateLabel = 'Hoy'
  } else if (isTomorrow) {
    dateLabel = 'Mañana'
  } else if (diffDays >= 2 && diffDays <= 6) {
    // En los próximos 6 días ej. "Jue 30 oct"
    const weekday = WEEKDAYS_SHORT[apptDate.getDay()] || ''
    const day = apptDate.getDate()
    const month = MONTHS_SHORT[apptDate.getMonth()] || ''
    dateLabel = `${weekday} ${day} ${month}`
  } else {
    // Más lejos ej. "12 nov"
    const day = apptDate.getDate()
    const month = MONTHS_SHORT[apptDate.getMonth()] || ''
    dateLabel = `${day} ${month}`
  }

  const timeLabel = formatTime12h(rawTime)
  const fullText = timeLabel ? `${dateLabel} · ${timeLabel}` : dateLabel

  return {
    text: fullText,
    isTodayOrTomorrow,
    isToday,
    isTomorrow,
  }
}

/**
 * Helper para obtener directamente el texto o "Sin cita" si no existe.
 */
export function formatNextAppointmentText(appt: NextAppointmentInput): string {
  const result = formatNextAppointment(appt)
  return result ? result.text : 'Sin cita'
}
