import type { LucideIcon } from 'lucide-react'

export interface TrustItem {
  value: string
  label: string
  icon: LucideIcon
}

interface TrustBarProps {
  items: TrustItem[]
}

export function TrustBar({ items }: TrustBarProps) {
  return (
    <section className="relative z-10 -mt-16 max-sm:mt-3 max-sm:mb-2 px-[var(--page-px)]">
      <div className="mx-auto grid max-w-[var(--container-max)] grid-cols-1 max-sm:rounded-[14px] divide-y divide-[var(--border-color)] rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)]/95 shadow-2xl backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map((item, idx) => {
          const Icon = item.icon
          return (
            <div
              key={idx}
              className="flex min-w-0 items-center gap-3 p-3 sm:gap-4 sm:px-6 sm:py-6 sm:justify-center"
            >
              <div className="flex h-12 w-12 max-sm:size-9 max-sm:shrink-0 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                <Icon size={22} className="max-sm:size-5" />
              </div>
              <div>
                <div className="text-2xl max-sm:text-xl font-bold tabular-nums text-[var(--text-primary)]">
                  {item.value}
                </div>
                <div className="text-sm text-[var(--text-secondary)]">
                  {item.label}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
