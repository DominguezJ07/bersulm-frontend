import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { rafflesAdminService } from '@/services/rafflesAdmin.service'
import type { AdminRaffle, RaffleAdminFilter } from '@/types'

export function useAdminRaffles() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filter, setFilter] = useState<RaffleAdminFilter>('all')

  const queryParams = useMemo(() => {
    switch (filter) {
      case 'pending':
        return { status: 'active' }
      case 'completed':
        return { status: 'completed' }
      case 'cancelled':
        return { status: 'cancelled' }
      case 'test':
        return { isTest: 'true' }
      case 'all':
      default:
        return {}
    }
  }, [filter])

  const { data: listData, isLoading: isListLoading } = useQuery({
    queryKey: ['raffle', 'admin', 'list', filter],
    queryFn: () => rafflesAdminService.list(queryParams),
    refetchInterval: 30_000,
  })

  const raffles = listData?.raffles ?? []
  const selectedId = searchParams.get('id') || null

  const selectRaffle = useCallback(
    (id: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set('id', id)
          return next
        },
        { replace: true }
      )
    },
    [setSearchParams]
  )

  // Auto-selection of closest active raffle or most recent
  useEffect(() => {
    if (raffles.length === 0) return
    if (selectedId && raffles.some((r) => r._id === selectedId)) return

    const activeRaffles = raffles.filter((r) => r.status === 'active')
    let chosen: AdminRaffle | undefined

    if (activeRaffles.length > 0) {
      chosen = [...activeRaffles].sort((a, b) => {
        const diffA = Math.abs(new Date(a.raffleDate).getTime() - Date.now())
        const diffB = Math.abs(new Date(b.raffleDate).getTime() - Date.now())
        return diffA - diffB
      })[0]
    } else {
      chosen = raffles[0]
    }

    if (chosen?._id) {
      selectRaffle(chosen._id)
    }
  }, [raffles, selectedId, selectRaffle])

  const { data: detailData, isLoading: isDetailLoading } = useQuery({
    queryKey: ['raffle', 'admin', 'detail', selectedId],
    queryFn: () => rafflesAdminService.get(selectedId!),
    enabled: Boolean(selectedId),
    refetchInterval: (query) => {
      const phase = query.state.data?.phase
      return phase === 'scheduled' || phase === 'ready' ? 15_000 : false
    },
  })

  const selectedRaffle = detailData ?? raffles.find((r) => r._id === selectedId) ?? null

  // Local secondsLeft countdown
  const [secondsLeft, setSecondsLeft] = useState<number>(0)
  const hasInvalidatedDetailRef = useRef(false)

  useEffect(() => {
    if (!selectedRaffle?.raffleDate) {
      setSecondsLeft(0)
      return
    }

    const calcSec = () => {
      const diffMs = Date.parse(selectedRaffle.raffleDate) - Date.now()
      return Math.max(0, Math.floor(diffMs / 1000))
    }

    setSecondsLeft(calcSec())
    hasInvalidatedDetailRef.current = false

    const interval = setInterval(() => {
      const remaining = calcSec()
      setSecondsLeft(remaining)

      if (remaining <= 0 && !hasInvalidatedDetailRef.current) {
        hasInvalidatedDetailRef.current = true
        queryClient.invalidateQueries({ queryKey: ['raffle', 'admin'] })
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [selectedRaffle?.raffleDate, queryClient])

  // Mutations
  const createMutation = useMutation({
    mutationFn: rafflesAdminService.create,
    onSuccess: (data: AdminRaffle) => {
      toast.success('Sorteo creado exitosamente')
      queryClient.invalidateQueries({ queryKey: ['raffle'] })
      if (data?._id) selectRaffle(data._id)
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al crear sorteo'
      toast.error(msg)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      rafflesAdminService.update(id, formData),
    onSuccess: () => {
      toast.success('Sorteo actualizado')
      queryClient.invalidateQueries({ queryKey: ['raffle'] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al actualizar sorteo'
      toast.error(msg)
    },
  })

  const extendMutation = useMutation({
    mutationFn: ({ id, minutes }: { id: string; minutes: number }) =>
      rafflesAdminService.extend(id, minutes),
    onSuccess: () => {
      toast.success('Sorteo extendido')
      queryClient.invalidateQueries({ queryKey: ['raffle'] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al extender sorteo'
      toast.error(msg)
    },
  })

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      rafflesAdminService.cancel(id, reason),
    onSuccess: () => {
      toast.success('Sorteo cancelado')
      queryClient.invalidateQueries({ queryKey: ['raffle'] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al cancelar sorteo'
      toast.error(msg)
    },
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => rafflesAdminService.remove(id),
    onSuccess: () => {
      toast.success('Sorteo eliminado')
      queryClient.invalidateQueries({ queryKey: ['raffle'] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al eliminar sorteo'
      toast.error(msg)
    },
  })

  const spinMutation = useMutation({
    mutationFn: (id: string) => rafflesAdminService.spin(id),
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || err?.message || 'Error al girar la ruleta'
      toast.error(msg)
    },
  })

  return {
    raffles,
    selectedRaffle,
    selectedId,
    selectRaffle,
    filter,
    setFilter,
    secondsLeft,
    isLoading: isListLoading,
    isDetailLoading,
    createRaffle: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateRaffle: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    extendRaffle: extendMutation.mutateAsync,
    isExtending: extendMutation.isPending,
    cancelRaffle: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,
    removeRaffle: removeMutation.mutateAsync,
    isRemoving: removeMutation.isPending,
    spinRaffle: spinMutation.mutateAsync,
    isSpinning: spinMutation.isPending,
    refreshRaffles: () => queryClient.invalidateQueries({ queryKey: ['raffle'] }),
  }
}
