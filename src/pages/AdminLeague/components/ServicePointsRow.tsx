import { useState, useEffect } from 'react'
import { RotateCw, Check, Trash2, Scissors } from 'lucide-react'
import type { Service } from '@/types'

interface ServicePointsRowProps {
  service: Service
  onSavePoints: (id: string, leaguePoints: number) => Promise<unknown>
  isSaving: boolean
}

function formatPrice(price: number | string | undefined): string {
  if (price === undefined || price === null || price === '') return '$0'
  const num = typeof price === 'string' ? parseFloat(price) : price
  if (isNaN(num)) return '$0'
  return `$${Math.round(num).toLocaleString('es-CO')}`
}

export function ServicePointsRow({
  service,
  onSavePoints,
  isSaving,
}: ServicePointsRowProps) {
  const serviceId = service._id || service.id || ''
  const currentPoints = service.leaguePoints ?? 0
  const [pointsInput, setPointsInput] = useState<string>(String(currentPoints))

  useEffect(() => {
    setPointsInput(String(service.leaguePoints ?? 0))
  }, [service.leaguePoints])

  const parsed = Number(pointsInput)
  const isInteger = Number.isInteger(parsed)
  const isValid =
    pointsInput.trim() !== '' &&
    !isNaN(parsed) &&
    isInteger &&
    parsed >= 0 &&
    parsed <= 1000

  const hasChanged = isValid && parsed !== currentPoints

  const validationError =
    pointsInput.trim() === ''
      ? 'El campo no puede estar vacío'
      : isNaN(parsed) || !isInteger
      ? 'Debe ser un número entero'
      : parsed < 0 || parsed > 1000
      ? 'Debe estar entre 0 y 1000 puntos'
      : null

  const handleSave = async () => {
    if (!hasChanged || !isValid || isSaving) return
    await onSavePoints(serviceId, parsed)
  }

  const handleRemove = async () => {
    if (isSaving || currentPoints <= 0) return
    const ok = window.confirm(
      'El servicio dejará de dar puntos en la Liga. Las citas ya completadas conservan sus puntos.'
    )
    if (!ok) return
    await onSavePoints(serviceId, 0)
    setPointsInput('0')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
  }

  const duration = service.durationMin || service.duration || 30
  const isActive = service.isActive !== false

  return (
    <article
      aria-labelledby={`service-name-${serviceId}`}
      className={`rounded-2xl sm:rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5 shadow-xs transition duration-200 hover:border-gold/40 ${
        !isActive ? 'opacity-70' : ''
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Información del servicio */}
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id={`service-name-${serviceId}`}
              className="font-bold text-base text-[var(--text-primary)] truncate"
            >
              {service.name}
            </h3>

            {/* Chip de puntos actuales */}
            {currentPoints > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/15 px-2.5 py-0.5 text-xs font-bold text-[var(--gold-text)] shadow-xs">
                +{currentPoints} pts
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                Sin puntos
              </span>
            )}

            {!isActive && (
              <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                Inactivo
              </span>
            )}
          </div>

          <p className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-x-2">
            {service.category && (
              <span className="capitalize font-medium text-[var(--text-secondary)]">
                {service.category}
              </span>
            )}
            {service.category && <span>·</span>}
            <span className="font-semibold text-[var(--text-primary)]">
              {formatPrice(service.price)}
            </span>
            <span>·</span>
            <span>{duration} min</span>
          </p>
        </div>

        {/* Controles de puntos */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <label
                htmlFor={`service-points-${serviceId}`}
                className="text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] sm:sr-only"
              >
                Puntos:
              </label>

              <div className="relative">
                <input
                  id={`service-points-${serviceId}`}
                  type="number"
                  min="0"
                  max="1000"
                  step="1"
                  inputMode="numeric"
                  value={pointsInput}
                  onChange={(e) => setPointsInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isSaving}
                  aria-invalid={Boolean(validationError)}
                  aria-describedby={`service-help-${serviceId}`}
                  placeholder="0"
                  className={`w-24 rounded-xl border bg-[var(--bg-primary)] px-3 py-2 text-center text-sm font-extrabold tabular-nums transition focus:outline-none ${
                    validationError
                      ? 'border-red-500 text-red-400 focus:border-red-500'
                      : 'border-[var(--border-color)] text-[var(--text-primary)] focus:border-gold'
                  }`}
                />
              </div>

              {/* Botón Guardar */}
              <button
                type="button"
                onClick={handleSave}
                disabled={!hasChanged || isSaving}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-on-accent shadow-xs transition hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <RotateCw size={14} className="animate-spin" />
                ) : (
                  <Check size={14} />
                )}
                <span>Guardar</span>
              </button>

              {/* Botón Quitar puntos */}
              {currentPoints > 0 && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isSaving}
                  title="Quitar puntos a este servicio"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition active:scale-95 disabled:opacity-40"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            {/* Mensajes de validación o ayuda */}
            <div
              id={`service-help-${serviceId}`}
              aria-live="polite"
              className="text-[11px]"
            >
              {validationError ? (
                <span className="text-red-400 font-medium">
                  {validationError}
                </span>
              ) : isValid && parsed > 0 ? (
                <span className="text-[var(--text-muted)]">
                  Al completar una cita, el cliente gana{' '}
                  <strong className="text-[var(--gold-text)]">+{parsed} pts</strong>
                </span>
              ) : (
                <span className="text-[var(--text-muted)]">
                  No otorga puntos en la Liga
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

