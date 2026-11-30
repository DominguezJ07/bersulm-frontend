import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { ADMIN_CANCELLED_APPOINTMENTS_KEY } from '@/hooks/useAppointments'
import { onSocketEvent } from '@/lib/socket'
import toast from 'react-hot-toast'
import { PostCompletionReviewModal } from './PostCompletionReviewModal'

interface PendingReview {
  appointmentId: string
  serviceName: string
  date: string
  time: string
}

export function AppointmentNotifications() {
  const { isAuthenticated, user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const queryClient = useQueryClient()
  const [pendingReview, setPendingReview] =
    useState<PendingReview | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return

    const unsubResync = onSocketEvent('socket:resync', () => {
      queryClient.invalidateQueries({ queryKey: ['league'] })
      if (isAdmin) {
        queryClient.invalidateQueries({ queryKey: ['admin', 'league'] })
      } else {
        queryClient.invalidateQueries({ queryKey: ['appointments'] })
      }
    })

    // Nueva reserva — solo admin
    const unsubCreated = onSocketEvent(
      'appointment:created',
      (data: unknown) => {
        if (!isAdmin) return

        const d = data as {
          _id?: string
          date?: string
          time?: string
          status?: string
          serviceName?: string
          clientName?: string
          userId?: { name?: string; email?: string }
          serviceId?: { name?: string; price?: number }
        }

        const clientName =
          d.clientName ||
          (typeof d.userId === 'object' && d.userId?.name
            ? d.userId.name : 'Un cliente')

        const serviceName =
          d.serviceName ||
          (typeof d.serviceId === 'object' && d.serviceId?.name
            ? d.serviceId.name : 'un servicio')

        const price =
          typeof d.serviceId === 'object' && d.serviceId?.price
            ? `$${Number(d.serviceId.price).toLocaleString('es-CO')}`
            : ''

        toast(
          (t) => (
            <div
              onClick={() => toast.dismiss(t.id)}
              style={{ cursor: 'pointer' }}
            >
              <p style={{
                fontWeight: 'bold',
                marginBottom: '6px',
                color: 'var(--color-gold)',
                fontSize: '15px'
              }}>
                📅 Nueva reserva
              </p>
              <p style={{ margin: '3px 0', fontSize: '13px' }}>
                <strong>Cliente:</strong> {clientName}
              </p>
              <p style={{ margin: '3px 0', fontSize: '13px' }}>
                <strong>Servicio:</strong> {serviceName}
                {price && ` · ${price}`}
              </p>
              <p style={{ margin: '3px 0', fontSize: '13px' }}>
                <strong>Fecha:</strong> {d.date}
              </p>
              <p style={{ margin: '3px 0', fontSize: '13px' }}>
                <strong>Hora:</strong> {d.time}
              </p>
              <p style={{
                marginTop: '8px',
                fontSize: '11px',
                color: 'var(--text-muted)'
              }}>
                Toca para cerrar
              </p>
            </div>
          ),
          {
            duration: 15000,
            style: {
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--accent-glow)',
              borderRadius: '16px',
              padding: '16px',
              maxWidth: '320px',
            },
            icon: null,
          }
        )

        queryClient.invalidateQueries({
          queryKey: ['admin-appointments']
        })
        queryClient.invalidateQueries({
          queryKey: ['admin-appointments-recent']
        })
        queryClient.invalidateQueries({
          queryKey: ['admin-stats']
        })
      }
    )

    // Cita cancelada — admin
    const unsubCancelled = onSocketEvent(
      'appointment:cancelled',
      () => {
        if (!isAdmin) return
        queryClient.invalidateQueries({
          queryKey: ['admin-appointments']
        })
        queryClient.invalidateQueries({
          queryKey: ['admin-stats']
        })
      }
    )

    // Cita confirmada — solo cliente
    const unsubConfirmed = onSocketEvent(
      'appointment:confirmed',
      (data: unknown) => {
        if (isAdmin) return
        const d = data as {
          _id?: string
          date?: string
          time?: string
          status?: string
          serviceName?: string
          clientName?: string
        }
        toast.success(
          `✅ Cita confirmada para el ${d.date} a las ${d.time}`,
          { duration: 6000 }
        )
        queryClient.invalidateQueries({
          queryKey: ['appointments']
        })
      }
    )

    // Cita completada — solo cliente
    const unsubCompleted = onSocketEvent(
      'appointment:completed',
      (data: unknown) => {
        if (isAdmin) {
          queryClient.invalidateQueries({
            queryKey: ['admin-appointments']
          })
          queryClient.invalidateQueries({
            queryKey: ['admin-stats']
          })
          return
        }
        const d = data as {
          _id?: string
          appointmentId?: string
          serviceName?: string
          date?: string
          time?: string
          status?: string
          clientName?: string
        }

        toast.success(
          '⭐ ¡Tu cita ha sido completada!',
          { duration: 3000 }
        )

        setTimeout(() => {
          setPendingReview({
            appointmentId: d._id || d.appointmentId || '',
            serviceName: d.serviceName || 'tu servicio',
            date: d.date || '',
            time: d.time || '',
          })
        }, 1000)

        queryClient.invalidateQueries({
          queryKey: ['appointments']
        })
      }
    )

    // Cita cancelada por admin — solo cliente
    const unsubCancelledByAdmin = onSocketEvent(
      'appointment:cancelled-by-admin',
      (data: unknown) => {
        if (isAdmin) return
        const d = data as {
          _id?: string
          date?: string
          time?: string
          status?: string
          serviceName?: string
          clientName?: string
          cancelReason?: string
        }
        const appointmentId = d._id
        if (appointmentId) {
          queryClient.setQueryData<string[]>(ADMIN_CANCELLED_APPOINTMENTS_KEY, (ids = []) =>
            ids.includes(appointmentId) ? ids : [...ids, appointmentId],
          )
        }
        toast.error(
          d.cancelReason
            ? `Cancelada por la barbería: ${d.cancelReason}`
            : `❌ Tu cita del ${d.date} a las ${d.time} fue cancelada`,
          { duration: 8000 }
        )
        queryClient.invalidateQueries({
          queryKey: ['appointments']
        })
      }
    )

    return () => {
      unsubResync()
      unsubCreated()
      unsubCancelled()
      unsubConfirmed()
      unsubCompleted()
      unsubCancelledByAdmin()
    }
  }, [isAuthenticated, isAdmin, queryClient])

  return (
    <>
      {pendingReview && (
        <PostCompletionReviewModal
          appointmentId={pendingReview.appointmentId}
          serviceName={pendingReview.serviceName}
          date={pendingReview.date}
          time={pendingReview.time}
          onClose={() => setPendingReview(null)}
        />
      )}
    </>
  )
}