import { ChevronDown } from 'lucide-react'
import { SectionHeading } from './SectionHeading'

export interface FaqItem {
  q: string
  a: string
}

interface FaqSectionProps {
  faqs: FaqItem[]
  openIndex: number | null
  onToggle: (i: number) => void
}

export function FaqSection({ faqs, openIndex, onToggle }: FaqSectionProps) {
  return (
    <section className="bg-[var(--bg-secondary)]/40 py-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          {/* Izquierda */}
          <SectionHeading
            eyebrow="Preguntas frecuentes"
            title="¿Tienes dudas?"
            description="Si no encuentras tu respuesta, escríbenos y te ayudamos."
          />

          {/* Derecha */}
          <div className="divide-y divide-[var(--border-color)] rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
            {faqs.map((faq, i) => {
              const isOpen = openIndex === i
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => onToggle(i)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium text-[var(--text-primary)]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gold transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    id={`faq-${i}`}
                    role="region"
                    className="grid transition-[grid-template-rows] duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
