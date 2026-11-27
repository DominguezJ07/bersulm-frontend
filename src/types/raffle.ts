export interface NextRaffle {
  raffleId: string | null
  source: 'raffle' | 'default'
  status: 'scheduled' | 'ready'
  raffleDate: string
  countdown: number
  prizeName: string | null
  prizeDescription?: string | null
  prizeImage?: string | null
}

export interface RaffleHistoryItem {
  raffleId: string
  prizeName: string
  prizeImage: string | null
  raffleDate: string
  spunAt: string
  winnerDisplayName: string
  participantCount: number
}

export interface RaffleHistoryResponse {
  raffles: RaffleHistoryItem[]
  total: number
  page: number
  totalPages: number
}

export interface RaffleWinnerPayload {
  raffleId: string
  prizeName: string
  winnerDisplayName: string
}
