import { useQuery } from '@tanstack/react-query'
import { rewardsService } from '@/services/rewards.service'
import type { SorteoCurrentData } from '@/types'

export function useCurrentRaffle() {
  return useQuery<SorteoCurrentData | null>({
    queryKey: ['raffle', 'current', 'home'],
    queryFn: async () => {
      try {
        const response = await rewardsService.getCurrentRaffle()
        return response.data ?? null
      } catch {
        return null
      }
    },
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })
}
