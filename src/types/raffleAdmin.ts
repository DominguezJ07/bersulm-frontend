export type RaffleAdminFilter = 'all' | 'pending' | 'completed' | 'cancelled' | 'test'

export interface AdminRaffleParticipant {
  _id: string
  name: string
  userId: string | null
}

export interface AdminRaffleWinner {
  participantId: string
  name: string
  userId: string | null
}

export interface AdminRaffleDraw {
  spunAt: string
  winnerIndex: number
  poolSnapshot: Array<{ participantId: string; name: string }>
}

export interface AdminRaffle {
  _id: string
  prize: {
    name: string
    description?: string
    images: string[]
  }
  status: 'active' | 'completed' | 'cancelled'
  phase: 'scheduled' | 'ready' | 'completed' | 'cancelled'
  isTest: boolean
  raffleDate: string
  createdAt: string
  participantCount: number
  participants?: AdminRaffleParticipant[]
  winner: AdminRaffleWinner | null
  draw: AdminRaffleDraw | null
  cancelReason?: string
}

export interface AdminRafflesListResponse {
  raffles: AdminRaffle[]
  total: number
  page: number
  totalPages: number
}
