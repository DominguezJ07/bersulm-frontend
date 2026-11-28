import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Cake } from 'lucide-react'
import { useBirthdayPerk } from '@/hooks/useBirthdayPerk'
import { useAuth } from '@/hooks/useAuth'

function getGreetedKey(userId: string, today: string): string {
  return `bersulm_birthday_greeted_${userId}_${today}`
}

function hasBeenGreeted(userId: string, today: string): boolean {
  try {
    return localStorage.getItem(getGreetedKey(userId, today)) === '1'
  } catch {
    return false
  }
}

function markGreeted(userId: string, today: string): void {
  try {
    localStorage.setItem(getGreetedKey(userId, today), '1')
  } catch {
    // ignorar errores de localStorage
  }
}

export function BirthdayGreetingModal() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: perk } = useBirthdayPerk()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!perk?.isBirthday || !perk.available || !perk.today || !user?._id) return
    if (hasBeenGreeted(user._id, perk.today)) return
    setOpen(true)
    markGreeted(user._id, perk.today)
  }, [perk, user?._id])

  useEffect(() => {
    if (!open) return
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  if (!open || !perk) return null

  const handleReserve = () => {
    setOpen(false)
    navigate('/reservas')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="birthday-greeting-title"
      className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="w-full max-w-md rounded-[24px] border border-gold/20 bg-[var(--bg-secondary)] p-8 shadow-2xl text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Cake size={32} />
          </div>
        </div>

        <h2
          id="birthday-greeting-title"
          className="text-xl font-semibold text-[var(--text-primary)]"
        >
          ¡Feliz cumpleaños, {user?.name?.split(' ')[0] || 'cliente'}!
        </h2>

        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Hoy tienes un{' '}
          <span className="font-semibold text-gold">
            {perk.discountPercent}%
          </span>{' '}
          de descuento en tu corte. Reserva ahora y celebra tu día con estilo.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)]"
          >
            Más tarde
          </button>
          <button
            type="button"
            onClick={handleReserve}
            className="flex-1 rounded-xl bg-gold py-3 text-sm font-semibold text-on-accent transition hover:brightness-110"
          >
            Reservar con descuento
          </button>
        </div>
      </div>
    </div>
  )
}
