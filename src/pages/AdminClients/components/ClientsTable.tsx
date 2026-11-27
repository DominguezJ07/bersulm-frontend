import {
  ChevronLeft,
  ChevronRight,
  User as UserIcon,
  CalendarClock,
} from 'lucide-react'
import type { AdminClientItem } from '@/types/adminUsers'
import { LOYALTY_TARGET } from '@/types/adminUsers'
import { formatShortDate } from '@/lib/dates'
import { formatNextAppointment } from '../utils/formatNextAppointment'

interface ClientsTableProps {
  clients: AdminClientItem[]
  isLoading?: boolean
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  onSelectClient: (id: string) => void
}

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function ClientsTable({
  clients,
  isLoading,
  page,
  totalPages,
  onPageChange,
  onSelectClient,
}: ClientsTableProps) {
  return (
    <div className="space-y-4">
      {/* Contenedor de la tabla con scroll horizontal en pantallas medianas */}
      <div className="overflow-x-auto rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-sm">
        <table className="w-full text-left text-xs">
          {/* Encabezado sticky */}
          <thead className="sticky top-0 z-10 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-5 py-3.5">Cliente</th>
              <th className="px-4 py-3.5">Código</th>
              <th className="px-4 py-3.5">Teléfono</th>
              <th className="px-4 py-3.5">Fidelidad</th>
              <th className="px-4 py-3.5">Última visita</th>
              <th className="px-4 py-3.5">Próxima cita</th>
              <th className="px-5 py-3.5 text-right">Estado</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--border-color)]">
            {isLoading ? (
              // Esqueletos de carga
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-[var(--bg-tertiary)]" />
                      <div className="space-y-1.5">
                        <div className="h-3 w-28 rounded bg-[var(--bg-tertiary)]" />
                        <div className="h-2.5 w-36 rounded bg-[var(--bg-tertiary)]" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-16 rounded bg-[var(--bg-tertiary)]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-20 rounded bg-[var(--bg-tertiary)]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-16 rounded bg-[var(--bg-tertiary)]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-20 rounded bg-[var(--bg-tertiary)]" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-20 rounded bg-[var(--bg-tertiary)]" />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="ml-auto h-5 w-16 rounded-full bg-[var(--bg-tertiary)]" />
                  </td>
                </tr>
              ))
            ) : clients.length === 0 ? (
              // Estado vacío
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-xs text-[var(--text-muted)]"
                >
                  <UserIcon size={36} className="mx-auto mb-2 text-gold/30" />
                  No hay clientes que coincidan con la búsqueda
                </td>
              </tr>
            ) : (
              // Filas de clientes
              clients.map((client) => {
                const id = client._id
                const isBlocked = !client.isActive
                const visits = client.loyalty?.visits ?? 0
                const target = LOYALTY_TARGET
                const pct = Math.min(100, Math.round((visits / target) * 100))

                return (
                  <tr
                    key={id}
                    tabIndex={0}
                    role="button"
                    onClick={() => onSelectClient(id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelectClient(id)
                      }
                    }}
                    className="cursor-pointer transition hover:bg-gold/5 focus:bg-gold/10 focus:outline-none"
                  >
                    {/* Cliente: Avatar + Nombre + Email */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/15 text-xs font-bold text-gold ring-1 ring-gold/20 overflow-hidden">
                          {client.hasAvatar ? (
                            <span className="font-bold">{getInitials(client.name)}</span>
                          ) : (
                            getInitials(client.name)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--text-primary)] truncate">
                            {client.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {client.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Código */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {client.memberCode ? (
                        <span className="font-mono text-xs font-bold text-[var(--gold-text)]">
                          {client.memberCode}
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>

                    {/* Teléfono */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-[var(--text-secondary)]">
                      {client.phone || '—'}
                    </td>

                    {/* Fidelidad */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[var(--text-primary)]">
                          {visits}/{target}
                        </span>
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--border-color)]">
                          <div
                            className="h-full rounded-full bg-gold transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Última visita */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-[var(--text-secondary)]">
                      {formatShortDate(client.stats?.lastVisitDate)}
                    </td>

                    {/* Próxima cita */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {(() => {
                        const nextAppt = formatNextAppointment(
                          client.stats?.nextAppointment
                        )
                        if (!nextAppt) {
                          return (
                            <span className="text-xs text-[var(--text-muted)]">
                              Sin cita
                            </span>
                          )
                        }
                        if (nextAppt.isTodayOrTomorrow) {
                          return (
                            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[var(--accent-glow-soft)] text-[var(--gold-text)]">
                              <CalendarClock size={13} className="shrink-0" />
                              <span>{nextAppt.text}</span>
                            </span>
                          )
                        }
                        return (
                          <span className="text-xs text-[var(--text-secondary)]">
                            {nextAppt.text}
                          </span>
                        )
                      })()}
                    </td>

                    {/* Estado */}
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      {isBlocked ? (
                        <span className="inline-block rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-400">
                          Bloqueado
                        </span>
                      ) : (
                        <span className="inline-block rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-green-400">
                          Activo
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-2 pt-1 text-xs">
          <span className="text-[var(--text-muted)]">
            Página <strong className="text-[var(--text-primary)]">{page}</strong> de{' '}
            <strong className="text-[var(--text-primary)]">{totalPages}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Siguiente
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
