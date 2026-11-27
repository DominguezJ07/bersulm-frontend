import { useState, useEffect, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminService } from '@/services/admin.service'
import type { AdminAppointment, AppointmentStats } from '@/types'

function getLocalToday(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function notifyAgendaError(err: unknown, defaultMsg: string) {
  const axiosErr = err as {
    response?: {
      status?: number
      data?: { message?: string }
    }
  }
  const status = axiosErr?.response?.status
  const msg = axiosErr?.response?.data?.message || ''

  const isAlreadyUpdated =
    (status === 400 || status === 409) &&
    (msg.includes('ya fue actualizada') || msg.includes('No se puede cambiar el estado'))

  if (isAlreadyUpdated) {
    if (typeof (toast as any).info === 'function') {
      (toast as any).info('Esta cita ya estaba actualizada')
    } else {
      toast('Esta cita ya estaba actualizada', { icon: 'ℹ️' })
    }
  } else {
    toast.error(msg || defaultMsg)
  }
}

export function useAdminAgenda() {
  const [date, setDateState] = useState<string | null>(() => getLocalToday())
  const [status, setStatusState] = useState<string>('all')
  const [q, setQState] = useState<string>('')
  const [debouncedQ, setDebouncedQ] = useState<string>('')
  const [page, setPage] = useState<number>(1)
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const queryClient = useQueryClient()

  // Debounce search query 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQ(q)
    }, 300)
    return () => clearTimeout(handler)
  }, [q])

  // Reset page to 1 when debounced query changes
  useEffect(() => {
    setPage(1)
  }, [debouncedQ])

  const setDate = useCallback((newDate: string | null) => {
    setDateState(newDate)
    setPage(1)
  }, [])

  const setStatus = useCallback((newStatus: string) => {
    setStatusState(newStatus)
    setPage(1)
  }, [])

  const setQ = useCallback((newQ: string) => {
    setQState(newQ)
  }, [])

  // Queries
  const appointmentsQuery = useQuery({
    queryKey: ['admin-appointments', { date, status, q: debouncedQ, page }],
    queryFn: () =>
      adminService.getRecentAppointments({
        page,
        limit: 20,
        status: status === 'all' ? undefined : status,
        date: date ?? undefined,
        q: debouncedQ || undefined,
        sort: date ? 'time_asc' : 'date_desc',
      }),
  })

  const statsQuery = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminService.getAppointmentStats(),
  })

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['admin-appointments'] })
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'league'] })
    queryClient.invalidateQueries({ queryKey: ['league'] })
  }, [queryClient])

  // Actions / Mutations
  const confirm = useCallback(
    async (id: string) => {
      setActionLoadingId(id)
      try {
        const res = await adminService.updateAppointmentStatus(id, 'confirmed')
        toast.success(res.message || 'Cita confirmada')
      } catch (err: unknown) {
        notifyAgendaError(err, 'Error al confirmar la cita')
      } finally {
        invalidate()
        setActionLoadingId(null)
      }
    },
    [invalidate]
  )

  const complete = useCallback(
    async (id: string) => {
      setActionLoadingId(id)
      try {
        const res = await adminService.updateAppointmentStatus(id, 'completed')
        toast.success(res.message || 'Cita marcada como completada')
      } catch (err: unknown) {
        notifyAgendaError(err, 'Error al completar la cita')
      } finally {
        invalidate()
        setActionLoadingId(null)
      }
    },
    [invalidate]
  )

  const cancel = useCallback(
    async (id: string, reason?: string) => {
      setActionLoadingId(id)
      try {
        const res = await adminService.cancelAppointment(id, reason)
        toast.success(res.message || 'Cita cancelada')
      } catch (err: unknown) {
        notifyAgendaError(err, 'Error al cancelar la cita')
      } finally {
        invalidate()
        setActionLoadingId(null)
      }
    },
    [invalidate]
  )

  // Navigation helpers
  const goToday = useCallback(() => {
    setDate(getLocalToday())
  }, [setDate])

  const shiftDay = useCallback((delta: number) => {
    setDateState((prevDate) => {
      const base = prevDate ? new Date(`${prevDate}T12:00:00`) : new Date()
      base.setDate(base.getDate() + delta)
      const year = base.getFullYear()
      const month = String(base.getMonth() + 1).padStart(2, '0')
      const day = String(base.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    })
    setPage(1)
  }, [])

  const showAllDates = useCallback(() => {
    setDate(null)
  }, [setDate])

  const appointments: AdminAppointment[] = appointmentsQuery.data?.data ?? []
  const total: number = appointmentsQuery.data?.pagination?.total ?? 0
  const totalPages: number = appointmentsQuery.data?.pagination?.totalPages ?? 1
  const stats: AppointmentStats | undefined = statsQuery.data?.data

  return {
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
    isLoading: appointmentsQuery.isLoading,
    isStatsLoading: statsQuery.isLoading,
    error: appointmentsQuery.error,
    refetch: appointmentsQuery.refetch,
    actionLoadingId,
    confirm,
    complete,
    cancel,
    goToday,
    shiftDay,
    showAllDates,
  }
}
