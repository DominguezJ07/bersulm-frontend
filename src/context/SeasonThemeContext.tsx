import { createContext, useContext, useEffect, useState, useMemo, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { appearanceService } from '@/services/appearance.service'
import {
  applyThemeForMode,
  clearInlinePalette,
  readCachedTheme,
  writeCachedTheme,
} from '@/lib/applyTheme'
import { onSocketEvent } from '@/lib/socket'
import type { ActiveTheme } from '@/types/appearance'

interface SeasonThemeContextValue {
  theme: ActiveTheme | null
  isPreview: boolean
  setPreview: (theme: ActiveTheme | null) => void
  clearPreview: () => void
}

const SeasonThemeContext = createContext<SeasonThemeContextValue | undefined>(undefined)

export function SeasonThemeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [cached, setCached] = useState<ActiveTheme | null>(() => readCachedTheme())
  const [preview, setPreview] = useState<ActiveTheme | null>(null)

  const { data } = useQuery({
    queryKey: ['appearance', 'active'],
    queryFn: appearanceService.getActive,
    staleTime: 5 * 60_000,
    refetchInterval: 15 * 60_000,
    refetchOnWindowFocus: true,
    retry: 1,
  })

  const theme = preview ?? data ?? cached

  useEffect(() => {
    if (!theme) return

    if (theme.key === 'original' && !preview) {
      clearInlinePalette()
    } else {
      applyThemeForMode(theme)
    }

    if (!preview) {
      writeCachedTheme(theme)
      setCached(theme)
    }
  }, [theme, preview])

  // Reapply correct palette when user toggles light/dark mode in Settings
  useEffect(() => {
    if (!theme) return

    const observer = new MutationObserver(() => {
      if (theme.key === 'original' && !preview) {
        clearInlinePalette()
      } else {
        applyThemeForMode(theme)
      }
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [theme, preview])

  // Invalidate queries when backend emits appearance:updated socket event
  useEffect(() => {
    const unsubscribe = onSocketEvent('appearance:updated', () => {
      queryClient.invalidateQueries({ queryKey: ['appearance', 'active'] })
    })

    return () => {
      unsubscribe?.()
    }
  }, [queryClient])

  const value = useMemo(
    () => ({
      theme: theme ?? null,
      isPreview: Boolean(preview),
      setPreview,
      clearPreview: () => setPreview(null),
    }),
    [theme, preview]
  )

  return (
    <SeasonThemeContext.Provider value={value}>
      {children}
    </SeasonThemeContext.Provider>
  )
}

export function useSeasonTheme(): SeasonThemeContextValue {
  const context = useContext(SeasonThemeContext)
  if (!context) {
    throw new Error('useSeasonTheme must be used within a SeasonThemeProvider')
  }
  return context
}
