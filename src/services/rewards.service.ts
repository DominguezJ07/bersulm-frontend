import api from '@/lib/api'
import type { Reward, ApiResponse, SorteoCurrentData } from '@/types'

export const rewardsService = {
  getCurrentRaffle: async (): Promise<ApiResponse<SorteoCurrentData>> => {
    const response = await api.get('/raffles/current')
    return response.data
  },

  getRewards: async (): Promise<ApiResponse<Reward[]>> => {
    const response = await api.get('/rewards')
    return response.data
  },

  getNextRaffle: async (): Promise<ApiResponse<NextRaffleData>> => {
    const response = await api.get('/raffles/next')
    return response.data
  },
}

export interface NextRaffleData {
  raffleId: string | null
  source: 'raffle' | 'default'
  status?: string
  raffleDate: string
  countdown: number
  prizeName?: string | null
  prizeImage?: string | null
}
