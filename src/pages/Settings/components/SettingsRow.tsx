import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ChevronRight } from 'lucide-react'

interface SettingsRowProps {
  icon: LucideIcon
  title: string
  description?: string
  onClick?: () => void
  right?: ReactNode
  tone?: 'default' | 'danger'
}

export function SettingsRow({
  icon: Icon,
  title,
  description,
  onClick,
  right,
  tone = 'default',
}: SettingsRowProps) {
  const isDanger = tone === 'danger'
  const isButton = Boolean(onClick)

  const content = (
    <>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          isDanger ? 'bg-red-500/10 text-red-400' : 'bg-gold/10 text-gold'
        }`}
      >
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={`text-[15px] font-medium ${
            isDanger ? 'text-red-400' : 'text-[var(--text-primary)]'
          }`}
        >
          {title}
        </div>
        {description && (
          <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)]">
            {description}
          </p>
        )}
      </div>

      {right ? (
        right
      ) : isButton && !isDanger ? (
        <ChevronRight size={18} className="shrink-0 text-[var(--text-muted)]" />
      ) : null}
    </>
  )

  const className = `flex w-full items-center gap-4 px-4 py-4 text-left sm:px-5 transition ${
    isButton
      ? 'hover:bg-[var(--text-primary)]/[0.03] focus-visible:outline-none focus-visible:bg-[var(--text-primary)]/[0.05]'
      : ''
  }`

  if (isButton) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    )
  }

  return <div className={className}>{content}</div>
}
