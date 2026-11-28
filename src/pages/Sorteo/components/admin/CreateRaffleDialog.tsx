import { useState, useEffect, useRef, useMemo, ChangeEvent, FormEvent } from 'react'
import { X, Upload, Clock, Sparkles, HelpCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface CreateRaffleDialogProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (formData: FormData) => Promise<void> | void
  isSubmitting?: boolean
}

type DurationOption = '2m' | '10m' | '1h' | '1d' | 'end-of-month' | 'custom'

function getEndOfMonthDate(): Date {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const lastDay = new Date(year, month + 1, 0).getDate()
  const target = new Date(year, month, lastDay, 19, 0, 0, 0)
  if (target.getTime() <= now.getTime()) {
    const nextMonthLastDay = new Date(year, month + 2, 0).getDate()
    return new Date(year, month + 1, nextMonthLastDay, 19, 0, 0, 0)
  }
  return target
}

function formatSummaryDate(d: Date): string {
  const str = d.toLocaleString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export function CreateRaffleDialog({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CreateRaffleDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState<DurationOption>('end-of-month')
  const [customDate, setCustomDate] = useState('')
  const [isTest, setIsTest] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Reset form on open
  useEffect(() => {
    if (isOpen) {
      setName('')
      setDescription('')
      setDuration('end-of-month')
      const minDate = new Date(Date.now() + 5 * 60 * 1000)
      const tzOffset = minDate.getTimezoneOffset() * 60000
      const localISOTime = new Date(minDate.getTime() - tzOffset).toISOString().slice(0, 16)
      setCustomDate(localISOTime)
      setIsTest(false)
      setFiles([])
      setPreviews([])
    }
  }, [isOpen])

  const targetDate = useMemo<Date>(() => {
    const now = Date.now()
    switch (duration) {
      case '2m':
        return new Date(now + 2 * 60 * 1000)
      case '10m':
        return new Date(now + 10 * 60 * 1000)
      case '1h':
        return new Date(now + 60 * 60 * 1000)
      case '1d':
        return new Date(now + 24 * 60 * 60 * 1000)
      case 'end-of-month':
        return getEndOfMonthDate()
      case 'custom':
        return customDate ? new Date(customDate) : new Date(now + 10 * 60 * 1000)
      default:
        return new Date(now + 24 * 60 * 60 * 1000)
    }
  }, [duration, customDate])

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    if (files.length + selected.length > 3) {
      toast.error('Puedes subir como máximo 3 imágenes')
      return
    }

    const newFiles = [...files, ...selected].slice(0, 3)
    setFiles(newFiles)
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file))
    setPreviews(newPreviews)
  }

  const removeFile = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index)
    setFiles(newFiles)
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file))
    setPreviews(newPreviews)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2 || name.trim().length > 80) {
      toast.error('El nombre del premio debe tener entre 2 y 80 caracteres')
      return
    }

    if (duration === 'custom') {
      const selected = new Date(customDate).getTime()
      if (isNaN(selected) || selected <= Date.now() + 60 * 1000) {
        toast.error('La fecha personalizada debe ser al menos 2 minutos en el futuro')
        return
      }
    }

    const formData = new FormData()
    formData.append('name', name.trim())
    if (description.trim()) {
      formData.append('description', description.trim())
    }
    formData.append('isTest', isTest ? 'true' : 'false')

    if (duration === '2m') formData.append('durationMinutes', '2')
    else if (duration === '10m') formData.append('durationMinutes', '10')
    else if (duration === '1h') formData.append('durationMinutes', '60')
    else if (duration === '1d') formData.append('durationMinutes', '1440')
    else if (duration === 'end-of-month') formData.append('raffleDate', getEndOfMonthDate().toISOString())
    else if (duration === 'custom') formData.append('raffleDate', new Date(customDate).toISOString())

    files.forEach((file) => {
      formData.append('images', file)
    })

    await onSubmit(formData)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-raffle-title"
      className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Nuevo sorteo
            </span>
            <h2 id="create-raffle-title" className="text-xl font-bold sm:text-2xl">
              Crear Sorteo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--text-muted)] transition hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Premio <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Corte gratis + Kit para barba"
              className="mt-2 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
            />
            <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]">
              {name.length}/80
            </p>
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Descripción (opcional)
            </label>
            <textarea
              maxLength={200}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles sobre lo que incluye el premio..."
              className="mt-2 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
            />
            <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]">
              {description.length}/200
            </p>
          </div>

          {/* Imágenes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Imágenes (opcional, máx 3)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="mt-2 flex flex-wrap gap-3">
              {previews.map((src, index) => (
                <div
                  key={index}
                  className="relative h-20 w-20 overflow-hidden rounded-2xl border border-gold/30 bg-[var(--bg-primary)]"
                >
                  <img src={src} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {previews.length < 3 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-color)] bg-[var(--bg-primary)]/50 text-[var(--text-muted)] transition hover:border-gold/60 hover:text-gold"
                >
                  <Upload size={20} />
                  <span className="mt-1 text-[10px]">Subir</span>
                </button>
              )}
            </div>
          </div>

          {/* Duración */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              <Clock size={14} className="text-gold" /> Duración del sorteo
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {[
                { id: '2m', label: '2 min' },
                { id: '10m', label: '10 min' },
                { id: '1h', label: '1 hora' },
                { id: '1d', label: '1 día' },
                { id: 'end-of-month', label: 'Fin de mes' },
                { id: 'custom', label: 'Personalizada' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDuration(opt.id as DurationOption)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                    duration === opt.id
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-gold/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {duration === 'custom' && (
              <div className="mt-3">
                <input
                  type="datetime-local"
                  required
                  value={customDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* Sorteo de prueba */}
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/40 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={isTest}
                onChange={(e) => setIsTest(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gold/40 text-gold focus:ring-gold"
              />
              <div>
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Sorteo de prueba (los clientes no lo ven)
                </span>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Útil para probar el temporizador, participantes y el giro de la ruleta sin alterar la experiencia de los clientes.
                </p>
              </div>
            </label>
          </div>

          {/* Resumen */}
          <div className="rounded-2xl border border-gold/30 bg-gold/10 p-4 text-center">
            <span className="text-xs text-[var(--text-secondary)]">Resumen de finalización:</span>
            <p className="mt-1 text-sm font-bold text-[var(--gold-text)] sm:text-base">
              Termina el {formatSummaryDate(targetDate)}
            </p>
          </div>

          {/* Botones */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-tertiary)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-on-accent shadow-lg shadow-gold/30 transition hover:brightness-110 disabled:opacity-50"
            >
              <Sparkles size={16} />
              {isSubmitting ? 'Creando...' : 'Crear sorteo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
