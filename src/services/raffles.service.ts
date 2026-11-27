import api from '@/lib/api'
import type { NextRaffle, RaffleHistoryResponse } from '@/types'

export const rafflesService = {
  getNext: async (): Promise<NextRaffle> => {
    const res = await api.get('/raffles/next')
    return (res.data?.data ?? res.data) as NextRaffle
  },

  getHistory: async (page = 1, limit = 10): Promise<RaffleHistoryResponse> => {
    const res = await api.get('/raffles/history', { params: { page, limit } })
    return (res.data?.data ?? res.data) as RaffleHistoryResponse
  },
}
