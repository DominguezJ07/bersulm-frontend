import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { appearanceService } from '@/services/appearance.service'
import { useSeasonTheme } from '@/context/SeasonThemeContext'
import type { ActivateThemePayload, CreateSchedulePayload } from '@/types/appearance'

function getErrorMessage(error: unknown, fallback: string): string {
  const err = error as { response?: { data?: { message?: string } }; message?: string }
  return err?.response?.data?.message || err?.message || fallback
}

export function useAppearanceAdmin() {
  const queryClient = useQueryClient()
  const { theme: activeTheme, isPreview, setPreview, clearPreview } = useSeasonTheme()

  const {
    data: themes = [],
    isLoading: isLoadingThemes,
    error: themesError,
  } = useQuery({
    queryKey: ['appearance', 'themes'],
    queryFn: appearanceService.getThemes,
    staleTime: 5 * 60_000,
  })

  const {
    data: schedules = [],
    isLoading: isLoadingSchedules,
    error: schedulesError,
  } = useQuery({
    queryKey: ['appearance', 'schedules'],
    queryFn: appearanceService.getSchedules,
    staleTime: 60_000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['appearance', 'active'] })
    queryClient.invalidateQueries({ queryKey: ['appearance', 'schedules'] })
  }

  const activateMutation = useMutation({
    mutationFn: (payload: ActivateThemePayload) => appearanceService.activate(payload),
    onSuccess: (data) => {
      invalidate()
      toast.success(`Tema ${data.name || ''} activado correctamente`)
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Error al activar el tema'))
    },
  })

  const resetToAutoMutation = useMutation({
    mutationFn: () => appearanceService.resetToAuto(),
    onSuccess: () => {
      invalidate()
      toast.success('Se restableció la apariencia automática')
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Error al restablecer apariencia'))
    },
  })

  const createScheduleMutation = useMutation({
    mutationFn: (payload: CreateSchedulePayload) => appearanceService.createSchedule(payload),
    onSuccess: () => {
      invalidate()
      toast.success('Tema programado exitosamente')
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Error al programar el tema'))
    },
  })

  const createSuggestedMutation = useMutation({
    mutationFn: (year: number) => appearanceService.createSuggested(year),
    onSuccess: (data) => {
      invalidate()
      toast.success(`Se programaron ${data.created} temas (${data.skipped} ya existían)`)
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Error al cargar calendario sugerido'))
    },
  })

  const deleteScheduleMutation = useMutation({
    mutationFn: (id: string) => appearanceService.deleteSchedule(id),
    onSuccess: () => {
      invalidate()
      toast.success('Programación eliminada')
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Error al eliminar la programación'))
    },
  })

  return {
    themes,
    schedules,
    activeTheme,
    isPreview,
    setPreview,
    clearPreview,
    isLoading: isLoadingThemes || isLoadingSchedules,
    themesError,
    schedulesError,
    isActivating: activateMutation.isPending,
    isResetting: resetToAutoMutation.isPending,
    isScheduling: createScheduleMutation.isPending,
    isSuggesting: createSuggestedMutation.isPending,
    isDeletingSchedule: deleteScheduleMutation.isPending,
    activate: activateMutation.mutateAsync,
    resetToAuto: resetToAutoMutation.mutateAsync,
    createSchedule: createScheduleMutation.mutateAsync,
    createSuggested: createSuggestedMutation.mutateAsync,
    deleteSchedule: deleteScheduleMutation.mutateAsync,
  }
}
