import api from '@/lib/api'
import type {
  LeagueCurrentData,
  LeagueEntriesResponse,
  LeagueEntry,
  LeagueProduct,
  LeagueLastSeason,
} from '@/types/league'

export const leagueService = {
  getCurrent: async (): Promise<LeagueCurrentData> => {
    const res = await api.get('/league/current')
    return res.data?.data ?? res.data
  },

  getMyEntries: async (page = 1): Promise<LeagueEntriesResponse> => {
    const res = await api.get('/league/me/entries', {
      params: { page },
    })
    const body = res.data?.data ?? res.data
    if (Array.isArray(body)) {
      return {
        entries: body,
        page,
        totalPages: 1,
        total: body.length,
        hasMore: false,
      }
    }
    const entries: LeagueEntry[] = body?.entries ?? body?.items ?? []
    const totalPages = body?.totalPages ?? body?.pagination?.totalPages ?? 1
    const currentPage = body?.page ?? body?.pagination?.page ?? page
    return {
      entries,
      page: currentPage,
      totalPages,
      total: body?.total ?? body?.pagination?.total ?? entries.length,
      hasMore: currentPage < totalPages,
    }
  },

  getProducts: async (): Promise<LeagueProduct[]> => {
    const res = await api.get('/league/products')
    const body = res.data?.data ?? res.data
    return Array.isArray(body) ? body : body?.products ?? []
  },

  getLastSeason: async (): Promise<LeagueLastSeason | null> => {
    const res = await api.get('/league/seasons/last')
    const body = res.data?.data ?? res.data
    if (!body || !body.season) return null
    return body
  },
}

