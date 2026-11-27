interface SwitchProps {
  checked: boolean
  onChange: () => void
  label: string
}

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
        checked
          ? 'bg-gold'
          : 'bg-[var(--bg-tertiary)] ring-1 ring-[var(--border-color)]'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full shadow transition-transform duration-300 ${
          checked
            ? 'translate-x-6 bg-surface-dark'
            : 'translate-x-1 bg-[var(--text-secondary)]'
        }`}
      />
    </button>
  )
}
