import { useState, useEffect, useCallback } from 'react'
import { useSeasonTheme } from '@/context/SeasonThemeContext'
import { getSeasonDecor, type Ornament, type Strip, type HeroEffect } from './seasonDecor'

const STORAGE_KEY = 'bersulm_season_effects'

function readSeasonEffectsPref(): boolean {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    if (val === 'off') return false
    return true
  } catch {
    return true
  }
}

export function useSeasonEffects(): {
  decor: { ornament: Ornament; strip: Strip; hero: HeroEffect }
  enabled: boolean
  reducedMotion: boolean
  setEnabled: (v: boolean) => void
} {
  const { theme } = useSeasonTheme()
  const decor = getSeasonDecor(theme?.key)

  const [enabled, setEnabledState] = useState<boolean>(() => readSeasonEffectsPref())
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const handleUpdate = () => {
      setEnabledState(readSeasonEffectsPref())
    }

    window.addEventListener('bersulm:season-effects', handleUpdate)
    window.addEventListener('storage', handleUpdate)

    return () => {
      window.removeEventListener('bersulm:season-effects', handleUpdate)
      window.removeEventListener('storage', handleUpdate)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches)
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const setEnabled = useCallback((value: boolean) => {
    try {
      localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off')
    } catch {
      // Ignore storage error
    }
    setEnabledState(value)
    window.dispatchEvent(new Event('bersulm:season-effects'))
  }, [])

  return {
    decor,
    enabled,
    reducedMotion,
    setEnabled,
  }
}
