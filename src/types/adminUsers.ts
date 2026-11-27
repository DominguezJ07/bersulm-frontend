export const LOYALTY_TARGET = 5

export interface Birthday {
  day: number
  month: number
}

export interface NextAppointment {
  date: string
  time: string
}

export interface AdminClientItemLoyalty {
  visits: number
  totalVisits: number
}

export interface AdminClientItemStats {
  appointmentsTotal: number
  completed: number
  lastVisitDate: string | null
  nextAppointment: NextAppointment | null
}

export interface AdminClientItem {
  _id: string
  name: string
  email: string
  phone?: string | null
  memberCode?: string | null
  role: 'user' | 'admin' | 'client' | string
  isActive: boolean
  hasAvatar: boolean
  createdAt: string
  birthday?: Birthday | null
  loyalty: AdminClientItemLoyalty | null
  stats: AdminClientItemStats
}

export interface AdminClientsPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AdminClientsListParams {
  q?: string
  status?: 'all' | 'active' | 'blocked'
  sort?: string
  page?: number
  limit?: number
}

export interface AdminClientsListResponse {
  clients: AdminClientItem[]
  pagination: AdminClientsPagination
}

export interface AdminClientsSummary {
  totalClients: number
  newThisMonth: number
  activeLast90Days: number
  blocked: number
  missingCodes: number
}

export interface AdminUserStatusUpdateResponse {
  _id: string
  name: string
  isActive: boolean
}

export interface BackfillCodesResponse {
  assigned: number
  from: string | null
  to: string | null
}

export interface ClientDetailUser {
  _id: string
  name: string
  email: string
  phone?: string | null
  memberCode?: string | null
  role: 'user' | 'admin' | 'client' | string
  isActive: boolean
  avatar?: string | null
  birthday?: Birthday | null
  createdAt: string
}

export interface ClientDetailStats {
  appointmentsTotal: number
  completed: number
  cancelled: number
  pending: number
  totalSpent: number
  lastVisitDate: string | null
  nextAppointment: NextAppointment | null
}

export interface ClientAppointmentDetail {
  _id: string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | string
  serviceName: string
  totalPrice: number
  discountReason?: 'birthday' | string | null
}

export interface ClaimedRewardDetail {
  rewardName: string
  claimedAt: string
  usedAt?: string | null
}

export interface ClientLoyaltyDetail {
  visits: number
  totalVisits: number
  currentCycle: number
  status: string
  claimedRewards: ClaimedRewardDetail[]
}

export interface ClientRaffleWin {
  raffleId: string
  prizeName: string
  spunAt: string
}

export interface ClientRafflesDetail {
  inRoster: boolean
  rosterParticipantId?: string | null
  wins: ClientRaffleWin[]
}

export interface ClientReviewDetail {
  _id: string
  rating: number
  comment: string
  status: 'pending' | 'approved' | 'rejected' | string
  createdAt: string
}

export interface AdminClientDetail {
  user: ClientDetailUser
  stats: ClientDetailStats
  appointments: ClientAppointmentDetail[]
  loyalty: ClientLoyaltyDetail | null
  raffles: ClientRafflesDetail
  reviews: ClientReviewDetail[]
}
