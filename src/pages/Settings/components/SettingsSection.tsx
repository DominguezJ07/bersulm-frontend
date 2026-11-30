import type { ReactNode } from 'react'

interface SettingsSectionProps {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}

export function SettingsSection({
  title,
  description,
  action,
  children,
}: SettingsSectionProps) {
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4 max-sm:gap-3 px-1">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] max-sm:text-lg max-sm:tracking-normal text-[var(--text-muted)]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="overflow-hidden rounded-2xl max-sm:rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-secondary)] divide-y divide-[var(--border-color)]">
        {children}
      </div>
    </section>
  )
}
