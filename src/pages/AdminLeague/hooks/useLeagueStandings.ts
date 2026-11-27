import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminLeagueStandingsResponse } from '@/types/league'

export function useLeagueStandings(season: string) {
  const [q, setQ] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQ(q)
    }, 300)
    return () => clearTimeout(handler)
  }, [q])

  useEffect(() => {
    setPage(1)
  }, [debouncedQ, season])

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<AdminLeagueStandingsResponse>({
    queryKey: ['admin', 'league', 'standings', { season, q: debouncedQ, page }],
    queryFn: () =>
      leagueAdminService.getStandings({
        season,
        q: debouncedQ || undefined,
        page,
        limit: 20,
      }),
    staleTime: 30 * 1000,
  })

  return {
    standings: data?.standings ?? [],
    pagination: data?.pagination ?? {
      page,
      limit: 20,
      total: 0,
      totalPages: 1,
    },
    isLoading,
    isFetching,
    isError,
    error,
    q,
    setQ,
    page,
    setPage,
    refetch,
  }
}

