import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authService } from '@/services/auth.service'
import { useAuth } from './useAuth'
import toast from 'react-hot-toast'
import type { Birthday } from '@/types'

export function useAuthProfile() {
  const { updateUser } = useAuth()
  const queryClient = useQueryClient()

  const avatarMutation = useMutation({
    mutationFn: (file: File) => authService.updateAvatar(file),
    onSuccess: (response) => {
      if (response.data) {
        updateUser(response.data)
      }
    },
  })

  const profileMutation = useMutation({
    mutationFn: (data: { name: string; phone?: string }) =>
      authService.updateProfile(data),
    onSuccess: (response) => {
      if (response.data) {
        updateUser(response.data)
      }
    },
  })

  const passwordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      authService.changePassword(data),
  })

  const birthdayMutation = useMutation({
    mutationFn: (birthday: Birthday | null) =>
      authService.setBirthday(birthday),
    onSuccess: (response) => {
      if (response.data) {
        updateUser(response.data)
      }
      queryClient.invalidateQueries({ queryKey: ['birthday-perk'] })
      toast.success('Cumpleaños actualizado correctamente')
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Error al actualizar el cumpleaños'
      toast.error(msg)
    },
  })

  return {
    updateAvatar: avatarMutation.mutateAsync,
    isUpdatingAvatar: avatarMutation.isPending,
    updateProfile: profileMutation.mutateAsync,
    isUpdatingProfile: profileMutation.isPending,
    changePassword: passwordMutation.mutateAsync,
    isChangingPassword: passwordMutation.isPending,
    setBirthday: birthdayMutation.mutateAsync,
    isSettingBirthday: birthdayMutation.isPending,
  }
}
