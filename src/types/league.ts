export interface LeaguePrize {
  position: number
  title: string
  description: string
}

export interface LeagueRankingUser {
  position: number
  userId: string
  displayName: string
  memberCode?: string | null
  points: number
}

export interface LeagueMe {
  position: number
  points: number
}

export interface LeagueCurrentData {
  season: string
  endsAt: string
  status: string
  prizes: LeaguePrize[]
  top: LeagueRankingUser[]
  me: LeagueMe | null
}

export interface LeagueEntry {
  _id: string
  points: number
  source: string
  label: string
  reason?: string
  createdAt: string
}

export interface LeagueEntriesResponse {
  entries: LeagueEntry[]
  page?: number
  totalPages?: number
  total?: number
  hasMore?: boolean
}

export interface LeagueProduct {
  _id: string
  name: string
  description?: string
  price: number
  points: number
  imageUrl?: string
}

export interface LeagueWinner {
  position: number
  displayName: string
  memberCode?: string | null
  points: number
}

export interface LeagueLastSeason {
  season: string
  prizes: LeaguePrize[]
  winners: LeagueWinner[]
}

// ------------------------------------
// Admin League Types
// ------------------------------------
export interface AdminLeagueStandingItem {
  position: number
  userId: string
  name: string
  memberCode?: string | null
  phone?: string | null
  points: number
  lastPointAt?: string | null
}

export interface AdminLeagueStandingsResponse {
  standings: AdminLeagueStandingItem[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface AddPointsPayload {
  userId: string
  source: 'manual' | 'product'
  points?: number
  productId?: string
  reason?: string
}

export interface AdminLeagueEntry {
  _id: string
  userId: string
  userName: string
  memberCode?: string | null
  points: number
  source: 'appointment' | 'product' | 'manual' | string
  label: string
  reason?: string
  createdByName?: string
  createdAt: string
  revertedBy?: string | null
}

export interface AdminLeagueEntriesResponse {
  entries: AdminLeagueEntry[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface AdminLeagueProduct {
  _id: string
  name: string
  description?: string
  price: number
  points: number
  imageUrl?: string
  order?: number
  isActive: boolean
  createdAt?: string
}

export interface AdminSeasonData {
  season: string
  status: 'open' | 'closed' | string
  endsAt: string
  prizes: LeaguePrize[]
  winners?: LeagueWinner[]
}


