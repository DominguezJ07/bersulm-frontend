import type { Theme } from '@/types/appearance'

interface ThemePreviewCardProps {
  theme: Theme
  isActive: boolean
  onPreview: (theme: Theme) => void
  onActivate: (theme: Theme) => void
  onSchedule: (theme: Theme) => void
}

export function ThemePreviewCard({
  theme,
  isActive,
  onPreview,
  onActivate,
  onSchedule,
}: ThemePreviewCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 transition hover:border-gold/40">
      <div>
        {/* Mini maqueta pintada con los colores del tema */}
        <div className="mb-4 overflow-hidden rounded-xl border border-[var(--border-color)] select-none">
          {/* Parte superior (versión oscura) */}
          <div
            style={{
              backgroundColor: theme.dark.bgPrimary,
              color: theme.dark.textPrimary,
            }}
            className="p-3"
          >
            {/* Barra superior con círculo accent */}
            <div
              style={{ backgroundColor: theme.dark.bgSecondary }}
              className="mb-3 flex items-center justify-between rounded-lg px-2.5 py-1.5"
            >
              <div className="flex items-center gap-1.5">
                <span
                  style={{ backgroundColor: theme.dark.accent }}
                  className="inline-block h-2.5 w-2.5 rounded-full"
                />
                <span
                  style={{ backgroundColor: theme.dark.textSecondary }}
                  className="inline-block h-1.5 w-12 rounded-full opacity-40"
                />
              </div>
              <div className="flex gap-1">
                <span
                  style={{ backgroundColor: theme.dark.textMuted }}
                  className="inline-block h-1.5 w-3 rounded-full opacity-30"
                />
                <span
                  style={{ backgroundColor: theme.dark.textMuted }}
                  className="inline-block h-1.5 w-3 rounded-full opacity-30"
                />
              </div>
            </div>

            {/* Botón píldora accent + 3 bolitas de color */}
            <div className="flex items-center justify-between">
              <span
                style={{
                  backgroundColor: theme.dark.accent,
                  color: theme.dark.onAccent,
                }}
                className="rounded-full px-3 py-1 text-[10px] font-bold shadow-sm"
              >
                Reservar
              </span>

              {/* 3 bolitas de color: accent, bgSecondary, textPrimary */}
              <div className="flex items-center gap-1.5">
                <span
                  title="Acento"
                  style={{ backgroundColor: theme.dark.accent }}
                  className="h-3.5 w-3.5 rounded-full border border-black/20"
                />
                <span
                  title="Fondo secundario"
                  style={{ backgroundColor: theme.dark.bgSecondary }}
                  className="h-3.5 w-3.5 rounded-full border border-[var(--border-color)]"
                />
                <span
                  title="Texto primario"
                  style={{ backgroundColor: theme.dark.textPrimary }}
                  className="h-3.5 w-3.5 rounded-full border border-black/20"
                />
              </div>
            </div>
          </div>

          {/* Franja mitad (versión clara) */}
          <div
            style={{
              backgroundColor: theme.light.bgPrimary,
              borderTop: `1px solid ${theme.light.border}`,
            }}
            className="flex items-center justify-between px-3 py-1.5"
          >
            <span
              style={{ color: theme.light.textSecondary }}
              className="text-[10px] font-medium"
            >
              Versión clara
            </span>
            <div className="flex items-center gap-1.5">
              <span
                style={{ backgroundColor: theme.light.accent }}
                className="h-2.5 w-2.5 rounded-full border border-black/10"
              />
              <span
                style={{ backgroundColor: theme.light.bgSecondary }}
                className="h-2.5 w-2.5 rounded-full border border-black/10"
              />
              <span
                style={{ backgroundColor: theme.light.textPrimary }}
                className="h-2.5 w-2.5 rounded-full border border-black/10"
              />
            </div>
          </div>
        </div>

        {/* Nombre y badge activo */}
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-base font-semibold text-[var(--text-primary)]">
            {theme.name}
          </h3>
          {isActive && (
            <span className="shrink-0 rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold">
              Activo
            </span>
          )}
        </div>

        {/* Descripción */}
        {theme.description && (
          <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
            {theme.description}
          </p>
        )}

        {/* Anuncio */}
        {theme.decor?.announcement && (
          <p className="mt-2 line-clamp-2 text-xs italic text-gold">
            "{theme.decor.announcement}"
          </p>
        )}
      </div>

      {/* Botones de acción */}
      <div className="mt-4 flex items-center gap-2 border-t border-[var(--border-color)] pt-3">
        <button
          type="button"
          onClick={() => onPreview(theme)}
          className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-gold hover:text-gold"
        >
          Vista previa
        </button>
        <button
          type="button"
          onClick={() => onActivate(theme)}
          className="flex-1 rounded-xl bg-gold px-3 py-1.5 text-xs font-semibold text-on-accent transition hover:brightness-110"
        >
          Activar
        </button>
        <button
          type="button"
          onClick={() => onSchedule(theme)}
          className="px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-gold"
        >
          Programar
        </button>
      </div>
    </div>
  )
}
