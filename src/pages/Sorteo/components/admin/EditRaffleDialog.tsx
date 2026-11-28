import { useState, useEffect, useRef, ChangeEvent, FormEvent } from 'react'
import { X, Upload, Clock, Edit2 } from 'lucide-react'
import toast from 'react-hot-toast'
import type { AdminRaffle } from '@/types'

interface EditRaffleDialogProps {
  isOpen: boolean
  raffle: AdminRaffle | null
  onClose: () => void
  onSubmit: (id: string, formData: FormData) => Promise<void> | void
  isSubmitting?: boolean
}

export function EditRaffleDialog({
  isOpen,
  raffle,
  onClose,
  onSubmit,
  isSubmitting = false,
}: EditRaffleDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [dateStr, setDateStr] = useState('')
  const [isTest, setIsTest] = useState(false)
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [newFiles, setNewFiles] = useState<File[]>([])
  const [newPreviews, setNewPreviews] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Escape key listener
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Populate from raffle
  useEffect(() => {
    if (raffle && isOpen) {
      setName(raffle.prize?.name || '')
      setDescription(raffle.prize?.description || '')
      setIsTest(raffle.isTest ?? false)
      setExistingImages(raffle.prize?.images || [])
      setNewFiles([])
      setNewPreviews([])

      if (raffle.raffleDate) {
        try {
          const d = new Date(raffle.raffleDate)
          const tzOffset = d.getTimezoneOffset() * 60000
          const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16)
          setDateStr(localISOTime)
        } catch {
          setDateStr('')
        }
      }
    }
  }, [raffle, isOpen])

  if (!isOpen || !raffle) return null

  const isScheduled = raffle.phase === 'scheduled'
  const canEditTest = !raffle.draw?.spunAt && raffle.status !== 'completed'
  const totalImagesCount = existingImages.length + newFiles.length

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    if (totalImagesCount + selected.length > 3) {
      toast.error('Puedes tener como máximo 3 imágenes en total')
      return
    }

    const updatedFiles = [...newFiles, ...selected].slice(0, 3 - existingImages.length)
    setNewFiles(updatedFiles)
    setNewPreviews(updatedFiles.map((file) => URL.createObjectURL(file)))
  }

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index))
  }

  const removeNewFile = (index: number) => {
    const updated = newFiles.filter((_, i) => i !== index)
    setNewFiles(updated)
    setNewPreviews(updated.map((f) => URL.createObjectURL(f)))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2 || name.trim().length > 80) {
      toast.error('El nombre del premio debe tener entre 2 y 80 caracteres')
      return
    }

    const formData = new FormData()
    formData.append('name', name.trim())
    formData.append('description', description.trim())

    if (canEditTest) {
      formData.append('isTest', isTest ? 'true' : 'false')
    }

    if (isScheduled && dateStr) {
      formData.append('raffleDate', new Date(dateStr).toISOString())
    }

    // Pass existing images remaining
    formData.append('existingImages', JSON.stringify(existingImages))

    // Append new uploaded files
    newFiles.forEach((file) => {
      formData.append('images', file)
    })

    await onSubmit(raffle._id, formData)
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-raffle-title"
      className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Gestión
            </span>
            <h2 id="edit-raffle-title" className="text-xl font-bold sm:text-2xl">
              Editar Sorteo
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
              className="mt-2 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Descripción
            </label>
            <textarea
              maxLength={200}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
            />
          </div>

          {/* Fecha (solo editable si scheduled) */}
          {isScheduled && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Clock size={14} className="text-gold" /> Fecha del sorteo
              </label>
              <input
                type="datetime-local"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
              />
            </div>
          )}

          {/* Imágenes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Imágenes ({totalImagesCount}/3)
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
              {existingImages.map((src, index) => (
                <div
                  key={`existing-${index}`}
                  className="relative h-20 w-20 overflow-hidden rounded-2xl border border-gold/30 bg-[var(--bg-primary)]"
                >
                  <img src={src} alt="Existente" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {newPreviews.map((src, index) => (
                <div
                  key={`new-${index}`}
                  className="relative h-20 w-20 overflow-hidden rounded-2xl border border-green-500/40 bg-[var(--bg-primary)]"
                >
                  <img src={src} alt="Nueva" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeNewFile(index)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {totalImagesCount < 3 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-color)] bg-[var(--bg-primary)]/50 text-[var(--text-muted)] transition hover:border-gold/60 hover:text-gold"
                >
                  <Upload size={20} />
                  <span className="mt-1 text-[10px]">Añadir</span>
                </button>
              )}
            </div>
          </div>

          {/* Sorteo de prueba (editable si no hay giro) */}
          {canEditTest && (
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/40 p-4">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={isTest}
                  onChange={(e) => setIsTest(e.target.checked)}
                  className="h-4 w-4 rounded border-gold/40 text-gold focus:ring-gold"
                />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Marcar como sorteo de prueba
                </span>
              </label>
            </div>
          )}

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
              <Edit2 size={16} />
              {isSubmitting ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
