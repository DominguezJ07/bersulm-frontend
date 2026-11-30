import api from '@/lib/api'
import type { ApiResponse } from '@/types'
import type {
  AdminLeagueStandingItem,
  AdminLeagueStandingsResponse,
  AddPointsPayload,
  AdminLeagueEntry,
  AdminLeagueEntriesResponse,
  AdminLeagueProduct,
  AdminSeasonData,
  LeaguePrize,
} from '@/types/league'

export const leagueAdminService = {
  getStandings: async (params?: {
    season?: string
    q?: string
    page?: number
    limit?: number
  }): Promise<AdminLeagueStandingsResponse> => {
    const res = await api.get('/league/admin/standings', { params })
    const body = res.data?.data ?? res.data
    const standings: AdminLeagueStandingItem[] = Array.isArray(body)
      ? body
      : body?.standings ?? body?.items ?? []
    const pagination = body?.pagination ?? res.data?.pagination ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: standings.length,
      totalPages: 1,
    }
    return { standings, pagination }
  },

  addPoints: async (payload: AddPointsPayload): Promise<{ message?: string }> => {
    const res = await api.post('/league/admin/points', payload)
    return res.data?.data ?? res.data
  },

  getEntries: async (params?: {
    season?: string
    userId?: string
    page?: number
    limit?: number
  }): Promise<AdminLeagueEntriesResponse> => {
    const res = await api.get('/league/admin/entries', { params })
    const body = res.data?.data ?? res.data
    const entries: AdminLeagueEntry[] = Array.isArray(body)
      ? body
      : body?.entries ?? body?.items ?? []
    const pagination = body?.pagination ?? res.data?.pagination ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: entries.length,
      totalPages: 1,
    }
    return { entries, pagination }
  },

  revertEntry: async (id: string): Promise<{ message?: string }> => {
    const res = await api.post(`/league/admin/entries/${id}/revert`)
    return res.data?.data ?? res.data
  },

  getProducts: async (): Promise<AdminLeagueProduct[]> => {
    const res = await api.get('/league/admin/products')
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body?.products ?? []
  },

  createProduct: async (formData: FormData): Promise<AdminLeagueProduct> => {
    const res = await api.post('/league/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  },

  updateProduct: async (id: string, formData: FormData): Promise<AdminLeagueProduct> => {
    const res = await api.put(`/league/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  },

  setProductActive: async (
    id: string,
    isActive: boolean
  ): Promise<AdminLeagueProduct> => {
    const res = await api.patch(`/league/admin/products/${id}/active`, { isActive })
    return res.data?.data ?? res.data
  },

  deleteProduct: async (id: string): Promise<{ message?: string; hidden?: boolean }> => {
    const res = await api.delete(`/league/admin/products/${id}`)
    return res.data?.data ?? res.data
  },

  getSeason: async (season: string): Promise<AdminSeasonData> => {
    const res = await api.get(`/league/admin/seasons/${season}`)
    return res.data?.data ?? res.data
  },

  updatePrizes: async (
    season: string,
    prizes: LeaguePrize[]
  ): Promise<AdminSeasonData> => {
    const res = await api.put(`/league/admin/seasons/${season}/prizes`, { prizes })
    return res.data?.data ?? res.data
  },

  closeSeason: async (season: string, force = false): Promise<AdminSeasonData> => {
    const res = await api.post(`/league/admin/seasons/${season}/close`, { force })
    return res.data?.data ?? res.data
  },

  reopenSeason: async (season: string): Promise<ApiResponse<AdminSeasonData>> => {
    const res = await api.post(`/league/admin/seasons/${season}/reopen`)
    return res.data
  },

  recalculateSeason: async (season: string): Promise<{ message?: string }> => {
    const res = await api.post(`/league/admin/seasons/${season}/recalculate`)
    return res.data?.data ?? res.data
  },

  updateServiceLeaguePoints: async (
    id: string,
    leaguePoints: number
  ): Promise<{ data: import('@/types').Service; message?: string }> => {
    const res = await api.patch(`/services/${id}/league-points`, { leaguePoints })
    return {
      data: res.data?.data ?? res.data?.service ?? res.data,
      message: res.data?.message,
    }
  },
}

