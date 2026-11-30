import { getApiErrorMessage } from '@/lib/apiError'
import { useRef } from 'react'
import { useQuery, useMutation, useMutationState, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminLeagueProduct } from '@/types/league'

const ADMIN_PRODUCTS_KEY = ['admin', 'league', 'products'] as const
const STORE_PRODUCTS_KEY = ['league', 'products'] as const
const TOGGLE_PRODUCT_KEY = [...ADMIN_PRODUCTS_KEY, 'toggle'] as const

type ToggleProduct = { id: string; isActive: boolean }

export function useLeagueProducts() {
  const queryClient = useQueryClient()
  const revalidateTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<AdminLeagueProduct[]>({
    queryKey: ADMIN_PRODUCTS_KEY,
    queryFn: leagueAdminService.getProducts,
    staleTime: 60 * 1000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_PRODUCTS_KEY })
    queryClient.invalidateQueries({ queryKey: STORE_PRODUCTS_KEY })
    queryClient.invalidateQueries({ queryKey: ['league'] })
  }

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => leagueAdminService.createProduct(formData),
    onSuccess: () => {
      toast.success('Producto creado exitosamente')
      invalidate()
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, 'Error al crear producto')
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
      const msg = getApiErrorMessage(err, 'Error al actualizar producto')
      toast.error(msg)
    },
  })

  const setCachedVisibility = ({ id, isActive }: ToggleProduct) => {
    queryClient.setQueryData<AdminLeagueProduct[]>(ADMIN_PRODUCTS_KEY, (cached) =>
      cached?.map((product) => product._id === id ? { ...product, isActive } : product),
    )
  }

  const toggleActiveMutation = useMutation({
    mutationKey: TOGGLE_PRODUCT_KEY,
    mutationFn: ({ id, isActive }: ToggleProduct) =>
      leagueAdminService.setProductActive(id, isActive),
    onMutate: async (product) => {
      await queryClient.cancelQueries({ queryKey: ADMIN_PRODUCTS_KEY, exact: true })
      const previous = queryClient.getQueryData<AdminLeagueProduct[]>(ADMIN_PRODUCTS_KEY)
        ?.find(({ _id }) => _id === product.id)
      setCachedVisibility(product)
      return previous && previous.isActive !== false
    },
    onSuccess: (_, variables) => {
      toast.success(
        variables.isActive
          ? 'Producto visible en la tienda'
          : 'Producto ocultado en la tienda'
      )
    },
    onError: (error, { id }, previousVisibility) => {
      if (previousVisibility !== undefined) {
        setCachedVisibility({ id, isActive: previousVisibility })
      }
      toast.error(getApiErrorMessage(error, 'Error al cambiar estado'))
    },
    onSettled: () => {
      clearTimeout(revalidateTimer.current)
      // Esperar a que se apliquen todos los cambios optimistas antes de releer el catálogo.
      revalidateTimer.current = setTimeout(() => {
        if (queryClient.isMutating({ mutationKey: TOGGLE_PRODUCT_KEY }) > 0) return
        void queryClient.invalidateQueries({ queryKey: ADMIN_PRODUCTS_KEY, exact: true })
        void queryClient.invalidateQueries({ queryKey: STORE_PRODUCTS_KEY, exact: true })
      }, 0)
    },
  })

  const togglingIds = useMutationState({
    filters: { mutationKey: TOGGLE_PRODUCT_KEY, status: 'pending' },
    select: (mutation) => (mutation.state.variables as ToggleProduct | undefined)?.id,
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
      const msg = getApiErrorMessage(err, 'Error al eliminar producto')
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
    toggleActive: toggleActiveMutation.mutate,
    togglingIds,
    deleteProduct: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  }
}

