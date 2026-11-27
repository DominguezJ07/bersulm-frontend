import type { Palette, ActiveTheme } from '@/types/appearance'

export const SEASON_CACHE_KEY = 'bersulm_season_theme'

const PALETTE_PROPERTIES = [
  '--color-gold',
  '--gold-text',
  '--color-on-accent',
  '--bg-primary',
  '--bg-secondary',
  '--bg-tertiary',
  '--bg-card',
  '--text-primary',
  '--text-secondary',
  '--text-muted',
  '--border-color',
] as const

export function isLightMode(): boolean {
  return document.documentElement.classList.contains('light-mode')
}

export function applyPalette(p: Palette): void {
  const root = document.documentElement
  root.style.setProperty('--color-gold', p.accent)
  root.style.setProperty('--gold-text', p.accentText)
  root.style.setProperty('--color-on-accent', p.onAccent)
  root.style.setProperty('--bg-primary', p.bgPrimary)
  root.style.setProperty('--bg-secondary', p.bgSecondary)
  root.style.setProperty('--bg-tertiary', p.bgTertiary)
  root.style.setProperty('--bg-card', p.bgCard)
  root.style.setProperty('--text-primary', p.textPrimary)
  root.style.setProperty('--text-secondary', p.textSecondary)
  root.style.setProperty('--text-muted', p.textMuted)
  root.style.setProperty('--border-color', p.border)

  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) {
    metaTheme.setAttribute('content', p.bgPrimary)
  }
}

export function clearInlinePalette(): void {
  const root = document.documentElement
  PALETTE_PROPERTIES.forEach((prop) => root.style.removeProperty(prop))

  const metaTheme = document.querySelector('meta[name="theme-color"]')
  if (metaTheme) {
    metaTheme.setAttribute('content', isLightMode() ? '#F5F1EC' : '#1a1208')
  }
}

export function applyThemeForMode(theme: ActiveTheme): void {
  applyPalette(isLightMode() ? theme.light : theme.dark)
}

export function readCachedTheme(): ActiveTheme | null {
  try {
    const raw = localStorage.getItem(SEASON_CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ActiveTheme
  } catch {
    return null
  }
}

export function writeCachedTheme(theme: ActiveTheme): void {
  try {
    localStorage.setItem(SEASON_CACHE_KEY, JSON.stringify(theme))
  } catch {
    // Ignore storage quota or disabled errors
  }
}
