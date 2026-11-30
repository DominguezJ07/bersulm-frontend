import { useState, useCallback, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useServices } from '@/hooks/useServices'
import { useAuth } from '@/hooks/useAuth'
import { useAppointmentQuote } from '@/hooks/useAppointmentQuote'
import { appointmentsService } from '@/services/appointments.service'
import { formatISODate } from '@/lib/format'
import { getApiErrorCode, getApiErrorMessage } from '@/lib/apiError'
import type { Service, TimeSlot, Appointment } from '@/types'

function generateAllSlots(): string[] {
  const slots: string[] = []
  let hour = 9
  let min = 0
  while (hour < 18 || (hour === 18 && min <= 30)) {
    slots.push(
      `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`
    )
    min += 30
    if (min === 60) {
      hour++
      min = 0
    }
  }
  return slots
}

export function useAppointmentFlow() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { isAuthenticated, user } = useAuth()

  const [step, setStep] = useState(0)
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null)
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [slotsError, setSlotsError] = useState('')
  const [slotsRevision, setSlotsRevision] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [bookingLimitReached, setBookingLimitReached] = useState(false)

  const { data: services, isLoading: servicesLoading, error: servicesError } = useServices()
  const { data: quote } = useAppointmentQuote(selectedService?._id || selectedService?.id)

  useEffect(() => {
    if (location.state?.selectedService) {
      setSelectedService(location.state.selectedService as Service)
      return
    }

    const serviceId = new URLSearchParams(location.search).get('servicio')
    if (serviceId) {
      const service = services?.find(({ _id, id }) => (_id || id) === serviceId)
      if (service) setSelectedService((current) => current ?? service)
    }
  }, [location.search, location.state, services])

  useEffect(() => {
    if (!selectedDate) {
      setSlots([])
      return
    }

    let mounted = true
    async function loadSlots() {
      setSlotsLoading(true)
      setSlotsError('')
      try {
        const date = formatISODate(selectedDate)
        if (!date) return
        const res = await appointmentsService.getAvailableSlots(date)
        const raw = res.data
        if (!mounted) return
        // Slots disponibles que retorna el backend
        const availableTimes = new Set(
          Array.isArray(raw)
            ? raw.map((s) => (typeof s === 'string' ? s : s.time || s.slot || ''))
            : []
        )

        // Generar TODOS los slots del día y marcar disponibilidad
        const allSlots = generateAllSlots().map((time) => ({
          time,
          available: availableTimes.has(time),
        }))

        setSlots(allSlots)
      } catch (error) {
        if (mounted) setSlotsError(getApiErrorMessage(error, 'Error cargando horarios'))
      } finally {
        if (mounted) setSlotsLoading(false)
      }
    }

    loadSlots()
    return () => {
      mounted = false
    }
  }, [selectedDate, slotsRevision])

  const handleNext = useCallback(() => {
    if (step === 0 && selectedService) {
      setStep(1)
    } else if (step === 1 && selectedDate && selectedTime) {
      setRequestError('')
      setStep(2)
    }
  }, [step, selectedService, selectedDate, selectedTime])

  const handleBack = useCallback(() => {
    if (confirmed) {
      setConfirmed(false)
      setStep(0)
      return
    }
    if (step > 0) {
      setRequestError('')
      setBookingLimitReached(false)
      setStep(step - 1)
    }
  }, [confirmed, step])

  const resetFlow = useCallback(() => {
    setConfirmed(false)
    setStep(0)
    setSelectedService(null)
    setSelectedDate(null)
    setSelectedTime('')
    setCalendarMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
    setSlots([])
    setSlotsError('')
    setRequestError('')
    setBookingLimitReached(false)
  }, [])

  const handleConfirm = useCallback(async () => {
    setRequestError('')
    setBookingLimitReached(false)

    if (!isAuthenticated || !user) {
      navigate('/login', { state: { from: location } })
      return
    }

    try {
      setSubmitting(true)
      const result = await appointmentsService.createAppointment({
        serviceId: selectedService?._id || selectedService?.id || '',
        date: formatISODate(selectedDate) || '',
        time: selectedTime,
        notes: '',
      })
      setConfirmed(true)
      setConfirmedBooking(result.data ?? null)
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status
      const message = getApiErrorMessage(err, 'Error al crear la reserva')

      if (getApiErrorCode(err) === 'ACTIVE_APPOINTMENTS_LIMIT') {
        setBookingLimitReached(true)
        setRequestError(message)
        const queryKey = ['booking-limit']
        void queryClient.invalidateQueries({ queryKey })
        void queryClient.prefetchQuery({ queryKey, queryFn: appointmentsService.getBookingLimit })
      } else if (status === 409 && /cumpleaños|birthday|descuento/i.test(message)) {
        setRequestError(message)
        void queryClient.invalidateQueries({ queryKey: ['appointment-quote'] })
      } else if (status === 409) {
        setRequestError(getApiErrorMessage(err, 'Esa hora acaba de ocuparse, elige otra.'))
        setSelectedTime('')
        setSlots([])
        setSlotsRevision((revision) => revision + 1)
        setStep(1)
      } else {
        setRequestError(message)
      }
    } finally {
      setSubmitting(false)
    }
  }, [
    navigate,
    location,
    selectedService,
    selectedDate,
    selectedTime,
    isAuthenticated,
    user,
    queryClient,
  ])

  const canContinueStep1 = Boolean(selectedService)
  const canContinueStep2 = Boolean(selectedDate && selectedTime)

  return {
    step,
    setStep,
    selectedService,
    setSelectedService,
    calendarMonth,
    setCalendarMonth,
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    confirmed,
    confirmedBooking,
    slots,
    slotsLoading,
    slotsError,
    services: (services ?? []) as Service[],
    servicesLoading,
    servicesError,
    submitting,
    requestError,
    bookingLimitReached,
    canContinueStep1,
    canContinueStep2,
    isAuthenticated,
    quote,
    handleNext,
    handleBack,
    resetFlow,
    handleConfirm,
    navigate,
    location,
  }
}
