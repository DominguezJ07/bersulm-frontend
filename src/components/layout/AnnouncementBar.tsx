import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { useSeasonTheme } from '@/context/SeasonThemeContext'

export function AnnouncementBar() {
  const { theme } = useSeasonTheme()
  const [dismissed, setDismissed] = useState(false)

  const announcement = theme?.decor?.announcement
  const themeKey = theme?.key

  useEffect(() => {
    if (!themeKey) return
    try {
      const isDismissed = localStorage.getItem(`bersulm_announcement_dismissed_${themeKey}`) === '1'
      setDismissed(isDismissed)
    } catch {
      setDismissed(false)
    }
  }, [themeKey])

  if (!announcement || dismissed) {
    return null
  }

  const handleDismiss = () => {
    setDismissed(true)
    if (themeKey) {
      try {
        localStorage.setItem(`bersulm_announcement_dismissed_${themeKey}`, '1')
      } catch {
        // Ignore localStorage error
      }
    }
  }

  return (
    <div
      role="region"
      aria-label="Anuncio de temporada"
      className="relative z-[60] bg-gold text-on-accent md:order-[-2]"
    >
      <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-center gap-3 px-10 py-2 text-center text-sm font-semibold">
        <span>{announcement}</span>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Cerrar anuncio"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-[var(--color-on-accent)]/10 transition"
      >
        <X size={16} />
      </button>
    </div>
  )
}
