import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { leagueService } from '@/services/league.service'
import { useAuth } from '@/hooks/useAuth'
import { onSocketEvent } from '@/lib/socket'
import type {
  LeagueCurrentData,
  LeagueEntriesResponse,
  LeagueProduct,
  LeagueLastSeason,
} from '@/types/league'

export function useLeague() {
  const queryClient = useQueryClient()
  const { isAuthenticated, user } = useAuth()
  const [entriesPage, setEntriesPage] = useState(1)

  // 1. Temporada actual
  const currentQuery = useQuery<LeagueCurrentData>({
    queryKey: ['league', 'current'],
    queryFn: leagueService.getCurrent,
    staleTime: 60 * 1000,
  })

  // 2. Mis movimientos (solo con sesión)
  const entriesQuery = useQuery<LeagueEntriesResponse>({
    queryKey: ['league', 'me', 'entries', entriesPage],
    queryFn: () => leagueService.getMyEntries(entriesPage),
    staleTime: 60 * 1000,
    enabled: isAuthenticated,
  })

  // 3. Productos de la tienda
  const productsQuery = useQuery<LeagueProduct[]>({
    queryKey: ['league', 'products'],
    queryFn: leagueService.getProducts,
    staleTime: 60 * 1000,
  })

  // 4. Última temporada finalizada
  const lastSeasonQuery = useQuery<LeagueLastSeason | null>({
    queryKey: ['league', 'last'],
    queryFn: leagueService.getLastSeason,
    staleTime: 60 * 1000,
  })

  // Escuchar socket 'league:updated' para refrescar en tiempo real
  useEffect(() => {
    const unsub = onSocketEvent('league:updated', () => {
      queryClient.invalidateQueries({ queryKey: ['league'] })
    })
    return () => {
      unsub()
    }
  }, [queryClient])

  return {
    isAuthenticated,
    user,
    // Temporada actual
    current: currentQuery.data,
    isLoadingCurrent: currentQuery.isLoading,
    isErrorCurrent: currentQuery.isError,
    errorCurrent: currentQuery.error,
    refetchCurrent: currentQuery.refetch,
    // Mis movimientos
    entriesData: entriesQuery.data,
    isLoadingEntries: entriesQuery.isLoading,
    isErrorEntries: entriesQuery.isError,
    refetchEntries: entriesQuery.refetch,
    entriesPage,
    setEntriesPage,
    // Productos
    products: productsQuery.data ?? [],
    isLoadingProducts: productsQuery.isLoading,
    isErrorProducts: productsQuery.isError,
    refetchProducts: productsQuery.refetch,
    // Última temporada
    lastSeason: lastSeasonQuery.data,
    isLoadingLastSeason: lastSeasonQuery.isLoading,
    // Refresco global
    refetchAll: () => {
      currentQuery.refetch()
      if (isAuthenticated) entriesQuery.refetch()
      productsQuery.refetch()
      lastSeasonQuery.refetch()
    },
  }
}

