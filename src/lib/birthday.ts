export const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export function daysInMonth(month: number): number {
  // Febrero siempre 29 para no excluir cumpleaños bisiestos
  if (month === 2) return 29
  if ([4, 6, 9, 11].includes(month)) return 30
  return 31
}

export function isValidBirthdayDay(month: number, day: number): boolean {
  if (!month || !day) return false
  return day >= 1 && day <= daysInMonth(month)
}

export function formatBirthday(birthday: { month: number; day: number } | null | undefined): string {
  if (!birthday) return 'No configurada'
  const monthName = MONTHS_ES[birthday.month - 1] ?? ''
  return `${birthday.day} de ${monthName.toLowerCase()}`
}
