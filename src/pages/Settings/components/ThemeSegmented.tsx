import { Moon, Sun } from 'lucide-react'

interface ThemeSegmentedProps {
  value: 'dark' | 'light'
  onChange: () => void
}

export function ThemeSegmented({ value, onChange }: ThemeSegmentedProps) {
  const isDark = value === 'dark'

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="inline-flex rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-1"
    >
      <button
        type="button"
        role="radio"
        aria-checked={isDark}
        onClick={() => {
          if (!isDark) onChange()
        }}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          isDark
            ? 'bg-gold text-on-accent'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Moon size={14} />
        <span>Oscuro</span>
      </button>

      <button
        type="button"
        role="radio"
        aria-checked={!isDark}
        onClick={() => {
          if (isDark) onChange()
        }}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          !isDark
            ? 'bg-gold text-on-accent'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Sun size={14} />
        <span>Claro</span>
      </button>
    </div>
  )
}
