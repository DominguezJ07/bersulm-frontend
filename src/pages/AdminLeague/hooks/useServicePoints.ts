import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { servicesService } from '@/services/services.service'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { Service } from '@/types'

export function useServicePoints() {
  const queryClient = useQueryClient()
  const [savingId, setSavingId] = useState<string | null>(null)

  const {
    data: services = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<Service[]>({
    queryKey: ['services', 'all'],
    queryFn: async () => {
      const res = await servicesService.getAll()
      const data = res?.data ?? (res as unknown as { services: Service[] }).services
      return Array.isArray(data) ? data : []
    },
    staleTime: 60 * 1000,
  })

  const mutation = useMutation({
    mutationFn: async ({ id, leaguePoints }: { id: string; leaguePoints: number }) => {
      setSavingId(id)
      return leagueAdminService.updateServiceLeaguePoints(id, leaguePoints)
    },
    onSuccess: (res) => {
      toast.success(res?.message || 'Puntos de Liga actualizados')
      queryClient.invalidateQueries({ queryKey: ['services'] })
      queryClient.invalidateQueries({ queryKey: ['services', 'all'] })
      queryClient.invalidateQueries({ queryKey: ['league'] })
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || (err as Error)?.message || 'Error al actualizar puntos de Liga'
      toast.error(msg)
    },
    onSettled: () => {
      setSavingId(null)
    },
  })

  return {
    services,
    isLoading,
    isError,
    error,
    refetch,
    updatePoints: mutation.mutateAsync,
    savingId,
    isSaving: mutation.isPending,
  }
}

