import { getApiErrorMessage } from '@/lib/apiError'
import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminUsersService } from '@/services/adminUsers.service'

export function useAdminClients() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Sincronización con URL
  const qParam = searchParams.get('q') || ''
  const statusParam =
    (searchParams.get('status') as 'all' | 'active' | 'blocked') || 'all'
  const sortParam = searchParams.get('sort') || 'recent'
  const pageParam = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const selectedUserId = searchParams.get('cliente') || null

  // Estado local para búsqueda con debounce de 300 ms
  const [searchInput, setSearchInput] = useState(qParam)

  // Mantener searchInput sincronizado si la URL cambia externamente (ej. navegación atrás)
  useEffect(() => {
    setSearchInput(qParam)
  }, [qParam])

  // Debounce del input de búsqueda hacia la URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentParam = searchParams.get('q') || ''
      const trimmed = searchInput.trim()
      if (trimmed !== currentParam) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev)
          if (trimmed) {
            next.set('q', trimmed)
          } else {
            next.delete('q')
          }
          next.set('page', '1')
          return next
        })
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchInput, searchParams, setSearchParams])

  // Queries
  const {
    data: listData,
    isLoading: isLoadingList,
    isPlaceholderData,
    refetch: refetchList,
  } = useQuery({
    queryKey: [
      'admin',
      'clients',
      { q: qParam, status: statusParam, sort: sortParam, page: pageParam },
    ],
    queryFn: () =>
      adminUsersService.list({
        q: qParam || undefined,
        status: statusParam,
        sort: sortParam,
        page: pageParam,
      }),
    placeholderData: keepPreviousData,
  })

  const {
    data: summaryData,
    isLoading: isLoadingSummary,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ['admin', 'clients', 'summary'],
    queryFn: adminUsersService.summary,
  })

  // Mutation para backfillCodes
  const backfillMutation = useMutation({
    mutationFn: adminUsersService.backfillCodes,
    onSuccess: (res) => {
      const assigned = res.assigned ?? 0
      if (assigned === 0) {
        toast.success('Todos los clientes ya tienen código')
      } else {
        const rangeText = res.from && res.to ? ` (${res.from}–${res.to})` : ''
        toast.success(`Se asignaron ${assigned} códigos${rangeText}`)
      }
      queryClient.invalidateQueries({ queryKey: ['admin', 'clients'] })
    },
    onError: (err: any) => {
      toast.error(
        getApiErrorMessage(err, 'Error al asignar códigos pendientes')
      )
    },
  })

  // Actualizadores de estado de la URL
  const setStatus = (status: 'all' | 'active' | 'blocked') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (status === 'all') {
        next.delete('status')
      } else {
        next.set('status', status)
      }
      next.set('page', '1')
      return next
    })
  }

  const setSort = (sort: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (sort === 'recent') {
        next.delete('sort')
      } else {
        next.set('sort', sort)
      }
      return next
    })
  }

  const setPage = (page: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set('page', String(page))
      return next
    })
  }

  const selectClient = (id: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (id) {
        next.set('cliente', id)
      } else {
        next.delete('cliente')
      }
      return next
    })
  }

  const clearSearch = () => {
    setSearchInput('')
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('q')
      next.set('page', '1')
      return next
    })
  }

  return {
    clients: listData?.clients ?? [],
    total: listData?.pagination?.total ?? 0,
    page: listData?.pagination?.page ?? pageParam,
    totalPages: listData?.pagination?.totalPages ?? 1,
    summary: summaryData,
    isLoadingList,
    isLoadingSummary,
    isPlaceholderData,
    // Estado de filtros
    q: qParam,
    searchInput,
    setSearchInput,
    clearSearch,
    status: statusParam,
    setStatus,
    sort: sortParam,
    setSort,
    setPage,
    // Drawer / Selección
    selectedUserId,
    selectClient,
    // Acciones
    backfillCodes: backfillMutation.mutateAsync,
    isBackfilling: backfillMutation.isPending,
    refetchList,
    refetchSummary,
  }
}
