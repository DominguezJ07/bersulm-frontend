import { Scissors, CalendarDays, Check } from 'lucide-react'
import { SectionHeading } from './SectionHeading'

const steps = [
  {
    icon: Scissors,
    title: 'Elige tu servicio',
    text: 'Corte, barba, color o tratamientos.',
  },
  {
    icon: CalendarDays,
    title: 'Escoge fecha y hora',
    text: 'Ve la disponibilidad real al instante.',
  },
  {
    icon: Check,
    title: 'Confirma y listo',
    text: 'Recibe la confirmación y suma visitas a tu tarjeta.',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <SectionHeading
          align="center"
          eyebrow="Así de fácil"
          title="Tu cita en 3 pasos"
          description="Sin llamadas ni esperas. Reserva cuando quieras desde tu celular."
        />

        <ol className="relative grid gap-6 max-sm:gap-3 md:grid-cols-3">
          <span
            aria-hidden
            className="absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent md:block"
          />

          {steps.map((step, idx) => {
            const Icon = step.icon
            return (
              <li
                key={step.title}
                className="mobile-card relative min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-center sm:p-7"
              >
                <div className="relative mx-auto flex h-16 w-16 max-sm:size-11 items-center justify-center rounded-full bg-[var(--bg-primary)] text-gold ring-1 ring-gold/40">
                  <Icon size={24} className="max-sm:size-5" />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-xs font-bold text-on-accent">
                    {idx + 1}
                  </span>
                </div>
                <h3 className="mt-5 max-sm:mt-3 text-lg font-semibold text-[var(--text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {step.text}
                </p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
