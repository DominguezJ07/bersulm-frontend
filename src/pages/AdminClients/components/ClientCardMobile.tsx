import { ChevronRight, Sparkles, Calendar, CalendarClock } from 'lucide-react'
import type { AdminClientItem } from '@/types/adminUsers'
import { LOYALTY_TARGET } from '@/types/adminUsers'
import { formatShortDate } from '@/lib/dates'
import { formatNextAppointment } from '../utils/formatNextAppointment'

interface ClientCardMobileProps {
  client: AdminClientItem
  onSelect: (id: string) => void
}

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function ClientCardMobile({ client, onSelect }: ClientCardMobileProps) {
  const id = client._id
  const isBlocked = !client.isActive
  const visits = client.loyalty?.visits ?? 0
  const target = LOYALTY_TARGET
  const pct = Math.min(100, Math.round((visits / target) * 100))

  return (
    <div
      tabIndex={0}
      role="button"
      onClick={() => onSelect(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(id)
        }
      }}
      className="mobile-card group relative min-w-0 cursor-pointer rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 shadow-sm transition hover:border-gold/40 focus:border-gold focus:outline-none"
    >
      {/* Cabecera: Avatar + Nombre/Email + Estado */}
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="flex items-center gap-3 max-sm:gap-2 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-xs font-bold text-gold ring-1 ring-gold/25 overflow-hidden">
            {getInitials(client.name)}
          </div>
          <div className="min-w-0">
            <h4 className="font-semibold text-sm text-[var(--text-primary)] truncate group-hover:text-gold transition">
              {client.name}
            </h4>
            <p className="text-xs text-[var(--text-muted)] truncate">
              {client.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isBlocked ? (
            <span className="rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[10px] font-bold text-red-400">
              Bloqueado
            </span>
          ) : (
            <span className="rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-[10px] font-bold text-green-400">
              Activo
            </span>
          )}
          <ChevronRight size={16} className="text-[var(--text-muted)] group-hover:text-gold transition" />
        </div>
      </div>

      {/* Grid de detalles: Código + Teléfono */}
      <div className="mt-3.5 max-sm:mt-2 grid grid-cols-2 gap-2 border-t border-[var(--border-color)] pt-3 text-xs">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Código
          </span>
          <p className="font-mono font-bold text-[var(--gold-text)]">
            {client.memberCode || '—'}
          </p>
        </div>

        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Teléfono
          </span>
          <p className="text-[var(--text-secondary)] truncate">
            {client.phone || '—'}
          </p>
        </div>
      </div>

      {/* Fidelidad */}
      <div className="mt-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 p-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 text-[var(--text-muted)]">
            <Sparkles size={12} className="text-gold" />
            Fidelidad
          </span>
          <span className="font-bold text-[var(--text-primary)]">
            {visits}/{target} visitas
          </span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
          <div
            className="h-full rounded-full bg-gold transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Fechas: Última visita y Próxima cita */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-1 truncate">
          <Calendar size={12} className="text-gold/70 shrink-0" />
          <span className="truncate">Última: {formatShortDate(client.stats?.lastVisitDate)}</span>
        </div>
        <div className="shrink-0 text-right">
          {(() => {
            const nextAppt = formatNextAppointment(
              client.stats?.nextAppointment
            )
            if (!nextAppt) {
              return (
                <span className="text-[var(--text-muted)]">Sin cita</span>
              )
            }
            if (nextAppt.isTodayOrTomorrow) {
              return (
                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold bg-[var(--accent-glow-soft)] text-[var(--gold-text)]">
                  <CalendarClock size={11} className="shrink-0" />
                  <span className="whitespace-nowrap">{nextAppt.text}</span>
                </span>
              )
            }
            return <span className="whitespace-nowrap">{nextAppt.text}</span>
          })()}
        </div>
      </div>
    </div>
  )
}
