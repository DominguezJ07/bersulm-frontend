import { useQuery } from '@tanstack/react-query'
import { appointmentsService } from '@/services/appointments.service'
import { useAuth } from './useAuth'

export function useBirthdayPerk() {
  const { isAuthenticated, user } = useAuth()
  const isAdmin = user?.role === 'admin' || user?.isAdmin

  return useQuery({
    queryKey: ['birthday-perk'],
    queryFn: async () => {
      const res = await appointmentsService.getBirthdayPerk()
      return res.data
    },
    enabled: isAuthenticated && !isAdmin,
    staleTime: 30 * 60 * 1000,
    retry: 1,
  })
}
