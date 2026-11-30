import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useQueryClient } from '@tanstack/react-query'
import { RefreshCw } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useAppointmentFlow } from './hooks/useAppointmentFlow'
import {
  StepIndicator,
  ServiceSelector,
  CalendarPicker,
  TimeSlotPicker,
  BookingSummary,
  BookingConfirmation,
  AppointmentHistory,
  AdminAppointmentsPanel,
  BookingActionBar,
} from './components'

export default function Appointments() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const flow = useAppointmentFlow()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] =
    useState<'nueva' | 'historial'>('nueva')

  // VISTA ADMIN — panel de gestión de citas
  if (isAdmin) {
    const handleRefresh = () => {
      queryClient.invalidateQueries({ queryKey: ['admin-appointments'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    }

    return (
      <main className="min-h-dvh bg-[var(--bg-primary)] px-6 py-10 max-sm:py-5 text-[var(--text-primary)] sm:px-8">
        <Helmet>
          <title>Agenda | BERSULM</title>
        </Helmet>
        <div className="mx-auto max-w-[var(--container-max)]">
          <header className="mb-8 flex flex-col gap-4 max-sm:mb-5 max-sm:gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-gold">
                Administración
              </p>
              <h1 className="mt-1 text-3xl font-semibold sm:text-4xl text-[var(--text-primary)]">
                Agenda
              </h1>
              <p className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
                Confirma, completa o cancela las citas de tus clientes.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="mobile-secondary-action inline-flex self-start sm:self-auto items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:border-gold hover:text-gold cursor-pointer"
            >
              <RefreshCw size={15} />
              Actualizar
            </button>
          </header>
          <AdminAppointmentsPanel />
        </div>
      </main>
    )
  }

  // VISTA CLIENTE — flujo de reserva + historial
  if (flow.confirmed) {
    return (
      <BookingConfirmation
        selectedService={flow.selectedService}
        selectedDate={flow.selectedDate}
        selectedTime={flow.selectedTime}
        confirmedBooking={flow.confirmedBooking}
        onReset={() => {
          flow.resetFlow()
          setActiveTab('nueva')
        }}
        onViewHistory={() => {
          flow.resetFlow()
          setActiveTab('historial')
        }}
      />
    )
  }

  return (
    <main className="min-h-dvh bg-[var(--bg-primary)]
      px-6 py-10 max-sm:py-5 text-[var(--text-primary)] sm:px-8">
      <Helmet>
        <title>Reservas | BERSULM</title>
        <meta name="description" content="Reserva tu cita en
          BERSULM en 3 pasos." />
      </Helmet>
      <div className="mx-auto max-w-[var(--container-max)]">
        <div className="mb-8 flex flex-col gap-6 max-sm:mb-5 max-sm:gap-3 lg:flex-row lg:items-end lg:justify-between">
          <header>
            <p className="text-sm uppercase tracking-[0.35em] text-gold">
              Reservas
            </p>
            <h1 className="mt-4 max-sm:mt-2 text-3xl font-semibold sm:text-4xl">
              Reserva tu experiencia
            </h1>
            <p className="mt-3 max-sm:mt-2 max-w-xl text-base text-[var(--text-secondary)]">
              Elige servicio, fecha y hora. Te toma menos de un minuto.
            </p>
          </header>

          {/* Tabs */}
          <div className="flex gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] p-1 w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('nueva')}
              className={`mobile-secondary-action rounded-full px-6 py-2.5 max-sm:px-3 text-sm font-semibold transition ${
                activeTab === 'nueva'
                  ? 'bg-gold text-on-accent'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Nueva Reserva
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('historial')}
              className={`mobile-secondary-action rounded-full px-6 py-2.5 max-sm:px-3 text-sm font-semibold transition ${
                activeTab === 'historial'
                  ? 'bg-gold text-on-accent'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Mis Citas
            </button>
          </div>
        </div>

        {/* Tab Nueva Reserva */}
        {activeTab === 'nueva' && (
          <div className="pb-28">
            <StepIndicator currentStep={flow.step} />

            {flow.step === 0 && (
              <ServiceSelector
                services={flow.services}
                selectedService={flow.selectedService}
                loading={flow.servicesLoading}
                error={flow.servicesError as Error | null}
                onSelect={flow.setSelectedService}
                onContinue={flow.handleNext}
                canContinue={flow.canContinueStep1}
              />
            )}

            {flow.step === 1 && (
              <section className="grid gap-6 max-sm:gap-3 lg:grid-cols-[minmax(0,400px)_1fr] lg:items-start">
                <CalendarPicker
                  calendarMonth={flow.calendarMonth}
                  selectedDate={flow.selectedDate}
                  onMonthChange={flow.setCalendarMonth}
                  onDateSelect={flow.setSelectedDate}
                />
                <TimeSlotPicker
                  slots={flow.slots}
                  selectedTime={flow.selectedTime}
                  loading={flow.slotsLoading}
                  error={flow.slotsError}
                  notice={flow.requestError}
                  onSelect={flow.setSelectedTime}
                  selectedDate={flow.selectedDate}
                />
              </section>
            )}

            {flow.step === 2 && (
              <BookingSummary
                selectedService={flow.selectedService}
                selectedDate={flow.selectedDate}
                selectedTime={flow.selectedTime}
                quote={flow.quote}
                submitting={flow.submitting}
                requestError={flow.requestError}
                onBack={flow.handleBack}
                onConfirm={flow.handleConfirm}
                onViewAppointments={flow.bookingLimitReached ? () => {
                  flow.resetFlow()
                  setActiveTab('historial')
                } : undefined}
              />
            )}

            {flow.step < 2 && (
              <BookingActionBar
                step={flow.step}
                service={flow.selectedService}
                date={flow.selectedDate}
                time={flow.selectedTime}
                canContinue={flow.step === 0 ? flow.canContinueStep1 : flow.canContinueStep2}
                onBack={flow.handleBack}
                onNext={flow.handleNext}
              />
            )}
          </div>
        )}

        {/* Tab Mis Citas */}
        {activeTab === 'historial' && <AppointmentHistory />}
      </div>
    </main>
  )
}