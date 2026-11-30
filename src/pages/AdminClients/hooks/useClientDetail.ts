import { getApiErrorMessage } from '@/lib/apiError'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminUsersService } from '@/services/adminUsers.service'
import { rafflesAdminService } from '@/services/rafflesAdmin.service'
import type { AdminClientDetail } from '@/types/adminUsers'

export function useClientDetail(userId: string | null) {
  const queryClient = useQueryClient()

  const {
    data: client,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<AdminClientDetail>({
    queryKey: ['admin', 'clients', 'detail', userId],
    queryFn: () => adminUsersService.detail(userId!),
    enabled: Boolean(userId),
  })

  // Mutación para activar / bloquear cuenta (isActive: boolean)
  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      adminUsersService.setStatus(userId!, isActive),
    onSuccess: (_, isActive) => {
      toast.success(
        isActive
          ? 'Cuenta desbloqueada correctamente'
          : 'Cuenta bloqueada correctamente'
      )
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
    },
    onError: (err: any) => {
      toast.error(
        getApiErrorMessage(err, 'Error al actualizar estado del cliente')
      )
    },
  })

  // Mutación para agregar a la lista del sorteo mensual (roster)
  const rosterMutation = useMutation({
    mutationFn: () => rafflesAdminService.addToRoster({ userId: userId! }),
    onSuccess: () => {
      toast.success('Agregado a la lista del sorteo')
      queryClient.invalidateQueries({
        queryKey: ['admin', 'clients', 'detail', userId],
      })
      queryClient.invalidateQueries({ queryKey: ['raffle', 'roster'] })
      queryClient.invalidateQueries({ queryKey: ['raffle', 'admin'] })
    },
    onError: (err: any) => {
      toast.error(
        getApiErrorMessage(err, 'Error al agregar a la lista del sorteo')
      )
    },
  })

  return {
    client,
    isLoading,
    isError,
    error,
    refetch,
    // Acciones
    setStatus: statusMutation.mutateAsync,
    isUpdatingStatus: statusMutation.isPending,
    addToRoster: rosterMutation.mutateAsync,
    isAddingToRoster: rosterMutation.isPending,
  }
}
