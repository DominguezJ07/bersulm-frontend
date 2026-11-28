import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { AdminAppointment } from './types'

interface CancelAppointmentDialogProps {
  open: boolean
  appt: AdminAppointment | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
}

const QUICK_REASONS = [
  'El cliente no puede asistir',
  'Barbero no disponible',
  'Reprogramada',
  'Otro',
]

function getClientName(userId: AdminAppointment['userId']): string {
  if (typeof userId === 'object' && userId !== null) {
    return userId.name || userId.email || 'Cliente'
  }
  return 'Cliente'
}

function getServiceName(serviceId: AdminAppointment['serviceId']): string {
  if (typeof serviceId === 'object' && serviceId !== null) {
    return serviceId.name || 'Servicio'
  }
  return 'Servicio'
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(d)
}

export function CancelAppointmentDialog({
  open,
  appt,
  isSubmitting,
  onClose,
  onConfirm,
}: CancelAppointmentDialogProps) {
  const [selectedReason, setSelectedReason] = useState<string>(QUICK_REASONS[0])
  const [customReason, setCustomReason] = useState<string>('')

  useEffect(() => {
    if (open) {
      setSelectedReason(QUICK_REASONS[0])
      setCustomReason('')
    }
  }, [open, appt])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, isSubmitting, onClose])

  if (!open || !appt) return null

  const clientName = getClientName(appt.userId)
  const serviceName = getServiceName(appt.serviceId)
  const dateFormatted = formatDate(appt.date)
  const summary = `${clientName} · ${serviceName} · ${dateFormatted} ${appt.time}`

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    let reason = selectedReason
    if (selectedReason === 'Otro') {
      reason = customReason.trim() || 'Cancelada por administrador'
    } else if (!reason) {
      reason = 'Cancelada por administrador'
    }
    onConfirm(reason)
  }

  return (
    <div className="modal-viewport modal-sheet fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-t-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">
              ¿Cancelar esta cita?
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
              {summary}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar diálogo"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
              Motivo de cancelación
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_REASONS.map((reason) => {
                const isSelected = selectedReason === reason
                return (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setSelectedReason(reason)}
                    disabled={isSubmitting}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? 'bg-gold text-on-accent'
                        : 'border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-gold/40'
                    }`}
                  >
                    {reason}
                  </button>
                )
              })}
            </div>
          </div>

          {selectedReason === 'Otro' && (
            <div>
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value.slice(0, 200))}
                disabled={isSubmitting}
                placeholder="Escribe el motivo detallado..."
                rows={3}
                maxLength={200}
                className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
              />
              <p className="text-right text-[10px] text-[var(--text-muted)]">
                {customReason.length}/200
              </p>
            </div>
          )}

          <p className="text-xs text-[var(--text-muted)]">
            El cliente recibirá una notificación.
          </p>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-[var(--border-color)] px-5 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-gold/40 hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
            >
              Volver
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-red-500/90 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : null}
              <span>Cancelar cita</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
