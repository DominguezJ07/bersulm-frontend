import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminLeagueEntriesResponse } from '@/types/league'

export function useLeagueEntries(season: string, userId?: string) {
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  useEffect(() => {
    setPage(1)
  }, [season, userId])

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery<AdminLeagueEntriesResponse>({
    queryKey: ['admin', 'league', 'entries', { season, userId, page }],
    queryFn: () =>
      leagueAdminService.getEntries({
        season,
        userId: userId || undefined,
        page,
        limit: 20,
      }),
    staleTime: 30 * 1000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'league', 'entries'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'league', 'standings'] })
    queryClient.invalidateQueries({ queryKey: ['league'] })
  }

  const revertMutation = useMutation({
    mutationFn: (id: string) => leagueAdminService.revertEntry(id),
    onSuccess: (res) => {
      toast.success(res?.message || 'Movimiento revertido correctamente')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al revertir movimiento'
      toast.error(msg)
    },
  })

  return {
    entries: data?.entries ?? [],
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
    page,
    setPage,
    refetch,
    revertEntry: revertMutation.mutateAsync,
    isReverting: revertMutation.isPending,
  }
}

