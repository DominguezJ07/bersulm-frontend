import { useState, useRef, useEffect } from 'react'
import { Clock, Plus, Edit2, Ban, Trash2, ChevronDown, AlertTriangle } from 'lucide-react'
import type { AdminRaffle } from '@/types'

interface CompactTimerProps {
  raffle: AdminRaffle
  secondsLeft: number
  onExtend: (minutes: number) => Promise<void> | void
  onEdit: () => void
  onCancel: (reason?: string) => Promise<void> | void
  onDelete: () => Promise<void> | void
}

function formatShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return ''
    return d.toLocaleDateString('es-CO', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

function formatRemainingTime(seconds: number): string {
  if (seconds <= 0) return 'Tiempo cumplido'
  const days = Math.floor(seconds / 86400)
  const rem = seconds % 86400
  const hours = Math.floor(rem / 3600)
  const minutes = Math.floor((rem % 3600) / 60)
  const secs = rem % 60

  const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  if (days > 0) {
    return `${days} d ${timeStr}`
  }
  return timeStr
}

export function CompactTimer({
  raffle,
  secondsLeft,
  onExtend,
  onEdit,
  onCancel,
  onDelete,
}: CompactTimerProps) {
  const [showExtendMenu, setShowExtendMenu] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const extendMenuRef = useRef<HTMLDivElement>(null)

  // Click outside to close extend menu
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (extendMenuRef.current && !extendMenuRef.current.contains(e.target as Node)) {
        setShowExtendMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isReady = raffle.phase === 'ready' || (raffle.status === 'active' && secondsLeft <= 0)
  const isScheduled = raffle.phase === 'scheduled' && secondsLeft > 0
  const isCompleted = raffle.status === 'completed'
  const isCancelled = raffle.status === 'cancelled'

  const canDelete =
    raffle.isTest ||
    isCancelled ||
    (raffle.status === 'active' && (raffle.participantCount || 0) === 0)

  const handleCancelSubmit = async () => {
    await onCancel(cancelReason.trim() || undefined)
    setShowCancelDialog(false)
    setCancelReason('')
  }

  const handleDeleteSubmit = async () => {
    await onDelete()
    setShowDeleteConfirm(false)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3">
        {/* Izquierda: Chips y Tiempo */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Chip de estado */}
          {isCancelled ? (
            <span className="rounded-full border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-400">
              Cancelado
            </span>
          ) : isCompleted ? (
            <span className="rounded-full border border-blue-500/40 bg-blue-500/15 px-2.5 py-0.5 text-xs font-semibold text-blue-400">
              Finalizado
            </span>
          ) : isReady ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/40 bg-green-500/20 px-2.5 py-0.5 text-xs font-bold text-green-400 animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Listo para girar
            </span>
          ) : (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
              Programado
            </span>
          )}

          {/* Chip de prueba */}
          {raffle.isTest && (
            <span className="rounded-full border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-xs font-bold text-purple-400">
              Prueba
            </span>
          )}

          {/* Texto de tiempo y fecha */}
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <Clock size={15} className="text-gold/80" />
            <span className="tabular-nums text-[var(--text-primary)] font-semibold">
              {isReady
                ? 'Tiempo cumplido'
                : isScheduled
                ? `Termina en ${formatRemainingTime(secondsLeft)}`
                : isCompleted
                ? 'Sorteado'
                : 'Detenido'}
            </span>
            {raffle.raffleDate && (
              <span className="text-xs text-[var(--text-muted)]">
                · {formatShortDate(raffle.raffleDate)}
              </span>
            )}
          </div>
        </div>

        {/* Derecha: Acciones */}
        <div className="flex items-center gap-2">
          {raffle.status === 'active' && (
            <>
              {/* Menú Extender */}
              <div className="relative" ref={extendMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowExtendMenu((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-gold hover:text-gold"
                >
                  <Plus size={14} />
                  Extender
                  <ChevronDown size={12} />
                </button>

                {showExtendMenu && (
                  <div className="absolute right-0 top-full z-20 mt-1.5 w-32 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-1.5 shadow-xl">
                    {[
                      { label: '+5 min', minutes: 5 },
                      { label: '+30 min', minutes: 30 },
                      { label: '+1 hora', minutes: 60 },
                      { label: '+1 día', minutes: 1440 },
                    ].map((opt) => (
                      <button
                        key={opt.minutes}
                        type="button"
                        onClick={() => {
                          onExtend(opt.minutes)
                          setShowExtendMenu(false)
                        }}
                        className="w-full px-3 py-1.5 text-left text-xs text-[var(--text-primary)] transition hover:bg-gold/10 hover:text-gold"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Editar */}
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-gold hover:text-gold"
              >
                <Edit2 size={13} />
                Editar
              </button>

              {/* Cancelar */}
              <button
                type="button"
                onClick={() => setShowCancelDialog(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:border-red-400 hover:bg-red-500/10"
              >
                <Ban size={13} />
                Cancelar
              </button>
            </>
          )}

          {/* Eliminar */}
          {canDelete && (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              title="Eliminar sorteo"
              className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 hover:border-red-500"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Diálogo simple de cancelación */}
      {showCancelDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCancelDialog(false)
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-bold text-[var(--text-primary)]">
                Cancelar Sorteo
              </h3>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              ¿Estás seguro de que deseas cancelar este sorteo? Los participantes no podrán girar la ruleta.
            </p>
            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Motivo (opcional)
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ej. Problemas de inventario con el premio"
                className="mt-1 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-red-400 focus:outline-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="rounded-full px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={handleCancelSubmit}
                className="rounded-full bg-red-500 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-600 shadow-lg shadow-red-500/20"
              >
                Confirmar Cancelación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo simple de eliminación */}
      {showDeleteConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDeleteConfirm(false)
          }}
        >
          <div className="w-full max-w-sm rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-red-400">
              Eliminar Sorteo
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Esta acción no se puede deshacer. Se eliminarán los datos de este sorteo.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="rounded-full px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeleteSubmit}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-700 shadow-lg shadow-red-600/20"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
