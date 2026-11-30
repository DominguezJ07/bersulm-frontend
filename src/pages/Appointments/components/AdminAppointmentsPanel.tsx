import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiError'
import { useAdminAgenda } from '../hooks/useAdminAgenda'
import { AgendaStats } from './admin/AgendaStats'
import { AgendaToolbar } from './admin/AgendaToolbar'
import { AgendaItem } from './admin/AgendaItem'
import { CancelAppointmentDialog } from './admin/CancelAppointmentDialog'
import type { AdminAppointment } from './admin/types'

function formatGroupHeader(dateStr: string): string {
  if (!dateStr || dateStr === 'sin-fecha') return 'Sin fecha'
  const [year, month, day] = dateStr.split('-').map(Number)
  const d = new Date(year, month - 1, day)
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function AdminAppointmentsPanel() {
  const {
    date,
    setDate,
    status,
    setStatus,
    q,
    setQ,
    page,
    setPage,
    appointments,
    total,
    totalPages,
    stats,
    isLoading,
    isStatsLoading,
    error,
    refetch,
    actionLoadingId,
    confirm,
    complete,
    cancel,
    goToday,
    shiftDay,
    showAllDates,
  } = useAdminAgenda()

  const [cancelTarget, setCancelTarget] = useState<AdminAppointment | null>(null)

  const showDate = date === null

  // Agrupación por fecha cuando se muestran todas las fechas
  const groupedAppointments = appointments.reduce<Record<string, AdminAppointment[]>>(
    (acc, appt) => {
      const key = appt.date || 'sin-fecha'
      if (!acc[key]) acc[key] = []
      acc[key].push(appt)
      return acc
    },
    {}
  )

  return (
    <div className="space-y-6 max-sm:space-y-5">
      {/* Indicadores / Métricas */}
      <AgendaStats
        stats={stats}
        isLoading={isStatsLoading}
        onPick={({ date: pickDate, status: pickStatus }) => {
          if (pickDate === 'today') {
            goToday()
          } else if (pickDate === null) {
            showAllDates()
          }
          if (pickStatus) {
            setStatus(pickStatus)
          }
        }}
      />

      {/* Barra de herramientas / filtros */}
      <AgendaToolbar
        date={date}
        onPrevDay={() => shiftDay(-1)}
        onNextDay={() => shiftDay(1)}
        onToday={goToday}
        onPickDate={setDate}
        onAllDates={showAllDates}
        status={status}
        onStatus={setStatus}
        q={q}
        onQ={setQ}
      />

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="mobile-card animate-pulse rounded-[20px] border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded bg-[var(--bg-tertiary)]" />
                  <div className="h-3 w-28 rounded bg-[var(--bg-tertiary)]" />
                </div>
                <div className="h-7 w-24 rounded-full bg-[var(--bg-tertiary)]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !isLoading && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-400">{getApiErrorMessage(error, 'Error al cargar las citas')}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-sm text-gold underline cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Sin resultados */}
      {!isLoading && !error && appointments.length === 0 && (
        <div className="rounded-[28px] border border-[var(--border-color)] bg-[var(--bg-secondary)] py-16 text-center">
          <CalendarDays
            size={40}
            className="mx-auto mb-4 text-[var(--text-muted)] opacity-40"
          />
          <p className="text-[var(--text-secondary)]">
            {date ? 'No hay citas para este día.' : 'No hay citas con estos filtros.'}
          </p>
          {date && (
            <button
              type="button"
              onClick={showAllDates}
              className="mt-4 rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold/10 cursor-pointer"
            >
              Ver todas las fechas
            </button>
          )}
        </div>
      )}

      {/* Lista de citas en línea de tiempo */}
      {!isLoading && !error && appointments.length > 0 && (
        <div className="relative ml-0 mt-6 space-y-4 max-sm:mt-5 max-sm:space-y-3 sm:ml-2">
          {showDate ? (
            Object.entries(groupedAppointments).map(([groupDate, items]) => (
              <div key={groupDate} className="space-y-4">
                <div className="pt-4 pb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  {formatGroupHeader(groupDate)}
                </div>
                <div className="space-y-4">
                  {items.map((appt) => (
                    <AgendaItem
                      key={appt._id}
                      appt={appt}
                      showDate={true}
                      isBusy={actionLoadingId === appt._id}
                      onConfirm={() => confirm(appt._id)}
                      onComplete={() => complete(appt._id)}
                      onCancel={() => setCancelTarget(appt)}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            appointments.map((appt) => (
              <AgendaItem
                key={appt._id}
                appt={appt}
                showDate={false}
                isBusy={actionLoadingId === appt._id}
                onConfirm={() => confirm(appt._id)}
                onComplete={() => complete(appt._id)}
                onCancel={() => setCancelTarget(appt)}
              />
            ))
          )}
        </div>
      )}

      {/* Paginación */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Página {page} de {totalPages} · {total} citas
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              aria-label="Página anterior"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              aria-label="Página siguiente"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] transition hover:border-gold hover:text-gold disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Diálogo de cancelación */}
      <CancelAppointmentDialog
        open={Boolean(cancelTarget)}
        appt={cancelTarget}
        isSubmitting={Boolean(actionLoadingId && cancelTarget && actionLoadingId === cancelTarget._id)}
        onClose={() => setCancelTarget(null)}
        onConfirm={async (reason) => {
          if (cancelTarget) {
            await cancel(cancelTarget._id, reason)
            setCancelTarget(null)
          }
        }}
      />
    </div>
  )
}
