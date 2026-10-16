import { useQuery } from '@tanstack/react-query'
import { appointmentsService } from '@/services/appointments.service'

export function useAppointmentQuote(serviceId: string | undefined | null) {
  return useQuery({
    queryKey: ['appointment-quote', serviceId],
    queryFn: async () => {
      const res = await appointmentsService.getQuote(serviceId as string)
      return res.data
    },
    enabled: Boolean(serviceId),
    staleTime: 2 * 60 * 1000,
    retry: 1,
  })
}
