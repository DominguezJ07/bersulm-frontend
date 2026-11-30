import { BadgeCheck, CalendarCheck, Gift } from 'lucide-react'

const steps = [
  {
    step: '01',
    icon: CalendarCheck,
    title: 'Reserva y asiste',
    desc: 'Cada cita completada suma 1 visita a tu tarjeta.',
  },
  {
    step: '02',
    icon: BadgeCheck,
    title: 'Completa 5 sellos',
    desc: 'Tu progreso se guarda automáticamente.',
  },
  {
    step: '03',
    icon: Gift,
    title: 'Juega y gana',
    desc: 'Descubre tu premio en el minijuego de cartas.',
  },
]

export function HowLoyaltyWorks() {
  return (
    <section className="mt-16 max-sm:mt-5">
      <div>
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
          Cómo funciona
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)] sm:text-base">
          Tres pasos, sin complicaciones.
        </p>
      </div>

      <ol className="mt-6 grid gap-4 max-sm:mt-3 max-sm:gap-3 sm:grid-cols-3">
        {steps.map(({ step, icon: Icon, title, desc }) => (
          <li
            key={step}
            className="mobile-card relative rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 sm:p-6"
          >
            <span className="absolute right-5 top-5 font-mono text-sm text-[var(--text-muted)]">
              {step}
            </span>
            <div className="flex size-9 items-center sm:size-12 justify-center rounded-2xl bg-gold/10 text-gold">
              <Icon size={22} />
            </div>
            <h3 className="mt-4 max-sm:mt-2 font-semibold text-[var(--text-primary)]">{title}</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{desc}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
