import { getApiErrorMessage } from '@/lib/apiError'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminSeasonData, LeaguePrize } from '@/types/league'

export function useLeagueSeason(season: string) {
  const queryClient = useQueryClient()

  const {
    data: seasonData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<AdminSeasonData>({
    queryKey: ['admin', 'league', 'season', season],
    queryFn: () => leagueAdminService.getSeason(season),
    enabled: Boolean(season),
    staleTime: 60 * 1000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'league', 'season', season] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'league', 'standings'] })
    queryClient.invalidateQueries({ queryKey: ['league'] })
  }

  const updatePrizesMutation = useMutation({
    mutationFn: (prizes: LeaguePrize[]) =>
      leagueAdminService.updatePrizes(season, prizes),
    onSuccess: () => {
      toast.success('Premios de la temporada guardados')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, 'Error al guardar premios')
      toast.error(msg)
    },
  })

  const closeSeasonMutation = useMutation({
    mutationFn: (force?: boolean) => leagueAdminService.closeSeason(season, force),
    onSuccess: () => {
      toast.success('Temporada cerrada exitosamente y ganadores congelados')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, 'Error al cerrar temporada')
      toast.error(msg)
    },
  })

  const reopenSeasonMutation = useMutation({
    mutationFn: () => leagueAdminService.reopenSeason(season),
    onSuccess: async (response) => {
      toast.success(response.message || 'Liga reabierta')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['league'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'league'] }),
      ])
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Error al reabrir la liga'))
    },
  })

  const recalculateMutation = useMutation({
    mutationFn: () => leagueAdminService.recalculateSeason(season),
    onSuccess: (res) => {
      toast.success(res?.message || 'Ranking recalculado correctamente')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, 'Error al recalcular ranking')
      toast.error(msg)
    },
  })

  return {
    seasonData,
    isLoading,
    isError,
    error,
    refetch,
    updatePrizes: updatePrizesMutation.mutateAsync,
    isUpdatingPrizes: updatePrizesMutation.isPending,
    closeSeason: closeSeasonMutation.mutateAsync,
    isClosing: closeSeasonMutation.isPending,
    reopenSeason: reopenSeasonMutation.mutate,
    isReopening: reopenSeasonMutation.isPending,
    recalculateSeason: recalculateMutation.mutateAsync,
    isRecalculating: recalculateMutation.isPending,
  }
}

