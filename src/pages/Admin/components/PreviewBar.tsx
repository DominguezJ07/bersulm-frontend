import { Eye } from 'lucide-react'

interface PreviewBarProps {
  themeName: string
  onActivate: () => void
  onExit: () => void
}

export function PreviewBar({ themeName, onActivate, onExit }: PreviewBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-4 z-[70] mx-auto flex w-[min(640px,92vw)] items-center gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 shadow-2xl backdrop-blur-md">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
        <Eye size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-[var(--text-primary)] sm:text-sm">
          Vista previa: <span className="text-gold">{themeName}</span>
        </p>
        <p className="truncate text-[11px] text-[var(--text-secondary)]">
          Solo tú la ves en este dispositivo
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onActivate}
          className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-on-accent transition hover:brightness-110"
        >
          Activar
        </button>
        <button
          type="button"
          onClick={onExit}
          className="rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)]"
        >
          Salir
        </button>
      </div>
    </div>
  )
}
