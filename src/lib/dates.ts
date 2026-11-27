/**
 * Utilidades compartidas de fechas para evitar desfases de zona horaria (UTC vs Local)
 */

export function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Parsea una fecha en formato 'YYYY-MM-DD' como Date local puro (y, m - 1, d)
 * evitando desfases de zona horaria causados por new Date('YYYY-MM-DD').
 */
export function parseLocalDate(dateStr?: string | null): Date | null {
  if (!dateStr) return null

  // Si viene en formato 'YYYY-MM-DD' o con prefijo 'YYYY-MM-DD'
  const match = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (match) {
    const y = parseInt(match[1], 10)
    const m = parseInt(match[2], 10)
    const d = parseInt(match[3], 10)
    const local = new Date(y, m - 1, d)
    return isNaN(local.getTime()) ? null : local
  }

  // Fallback para strings ISO u otros formatos
  const parsed = new Date(dateStr)
  if (isNaN(parsed.getTime())) return null
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
}

/**
 * Formatea una fecha en formato corto: ej. "28 oct 2026"
 */
export function formatShortDate(
  dateStr?: string | null,
  fallback: string = 'Nunca'
): string {
  if (!dateStr) return fallback
  const d = parseLocalDate(dateStr)
  if (!d) return fallback
  return d.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Formatea una fecha en formato largo: ej. "28 de octubre de 2026"
 */
export function formatLongDate(
  dateStr?: string | null,
  fallback: string = 'Fecha no disponible',
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateStr) return fallback
  const d = parseLocalDate(dateStr)
  if (!d) return fallback
  const formatted = d.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  })
  return options?.weekday ? capitalize(formatted) : formatted
}

