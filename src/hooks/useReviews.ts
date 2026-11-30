import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getApiErrorMessage } from '@/lib/apiError'
import { reviewsService } from '@/services/reviews.service'

export function useApprovedReviews(limit?: number) {
  return useQuery({
    queryKey: ['reviews', 'approved', { limit }],
    queryFn: () => reviewsService.getApproved({ limit }),
    staleTime: 10 * 60 * 1000,
  })
}

export function usePendingReviews() {
  return useQuery({
    queryKey: ['reviews-pending'],
    queryFn: reviewsService.getPending,
    refetchInterval: 30000,
  })
}

export function useCreateReview() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: reviewsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })

  return {
    createReview: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
  }
}

export function useDeleteReview() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: reviewsService.delete,
    onSuccess: async () => {
      toast.success('Reseña eliminada')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['reviews'] }),
        queryClient.invalidateQueries({ queryKey: ['reviews-pending'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'clients', 'detail'] }),
      ])
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Error al eliminar la reseña'))
    },
  })

  const deleteReview = (id: string) => {
    if (window.confirm('¿Quieres eliminar esta reseña?')) mutation.mutate(id)
  }

  return { deleteReview, isDeleting: mutation.isPending }
}
