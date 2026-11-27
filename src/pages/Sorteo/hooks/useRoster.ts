import { useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  rafflesAdminService,
  type RosterParticipant,
} from '@/services/rafflesAdmin.service'

export function useRoster() {
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['raffle', 'roster'],
    queryFn: rafflesAdminService.getRoster,
    staleTime: 0,
    refetchOnMount: 'always',
  })

  const participants: RosterParticipant[] = useMemo(() => {
    return data?.participants ?? []
  }, [data?.participants])

  console.info('[roster] recibidos', participants.length)

  const total = data?.total ?? participants.length
  const activeCount =
    data?.activeCount ?? participants.filter((p) => p.isActive !== false).length

  // Activos en el orden devuelto por el servidor
  const activeNames = useMemo(() => {
    return participants
      .filter((p) => p.isActive !== false)
      .map((p) => p.name)
  }, [participants])

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['raffle', 'roster'] })
    queryClient.invalidateQueries({ queryKey: ['raffle', 'admin'] })
  }

  const addMutation = useMutation({
    mutationFn: rafflesAdminService.addToRoster,
    onSuccess: invalidateAll,
  })

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: { name?: string; isActive?: boolean }
    }) => rafflesAdminService.updateRosterParticipant(id, payload),
    onSuccess: invalidateAll,
  })

  const removeMutation = useMutation({
    mutationFn: rafflesAdminService.deleteRosterParticipant,
    onSuccess: invalidateAll,
  })

  return {
    participants,
    activeNames,
    activeCount,
    total,
    isLoading,
    refetch,
    addParticipant: addMutation.mutateAsync,
    isAdding: addMutation.isPending,
    updateParticipant: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    removeParticipant: removeMutation.mutateAsync,
    isRemoving: removeMutation.isPending,
  }
}
