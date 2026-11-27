import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminLeagueProduct } from '@/types/league'

export function useLeagueProducts() {
  const queryClient = useQueryClient()

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<AdminLeagueProduct[]>({
    queryKey: ['admin', 'league', 'products'],
    queryFn: leagueAdminService.getProducts,
    staleTime: 60 * 1000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'league', 'products'] })
    queryClient.invalidateQueries({ queryKey: ['league', 'products'] })
    queryClient.invalidateQueries({ queryKey: ['league'] })
  }

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => leagueAdminService.createProduct(formData),
    onSuccess: () => {
      toast.success('Producto creado exitosamente')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al crear producto'
      toast.error(msg)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      leagueAdminService.updateProduct(id, formData),
    onSuccess: () => {
      toast.success('Producto actualizado exitosamente')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al actualizar producto'
      toast.error(msg)
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      leagueAdminService.setProductActive(id, isActive),
    onSuccess: (_, variables) => {
      toast.success(
        variables.isActive
          ? 'Producto visible en la tienda'
          : 'Producto ocultado en la tienda'
      )
      invalidate()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al cambiar estado'
      toast.error(msg)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leagueAdminService.deleteProduct(id),
    onSuccess: (res) => {
      if (res?.hidden) {
        toast('El producto tenía compras asociadas, por lo que fue ocultado', {
          icon: 'ℹ️',
        })
      } else {
        toast.success(res?.message || 'Producto eliminado')
      }
      invalidate()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al eliminar producto'
      toast.error(msg)
    },
  })

  return {
    products,
    isLoading,
    isError,
    refetch,
    createProduct: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateProduct: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    toggleActive: toggleActiveMutation.mutateAsync,
    isToggling: toggleActiveMutation.isPending,
    deleteProduct: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  }
}

