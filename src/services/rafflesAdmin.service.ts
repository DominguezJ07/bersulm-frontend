import api from '@/lib/api'
import type { AdminRaffle, AdminRafflesListResponse } from '@/types'

export interface RosterParticipant {
  _id: string
  name: string
  userId?: string | null
  memberCode?: string | null
  isActive: boolean
  createdAt?: string
}

export interface RosterResponse {
  participants: RosterParticipant[]
  total: number
  activeCount: number
}

export interface AddToRosterResponse {
  added: Array<{ _id: string; name: string }>
  skipped: Array<{ name: string; reason: string }>
}

export interface SpinRaffleResponse {
  raffle: AdminRaffle
  winnerIndex: number
  pool: Array<{ participantId: string; name: string }>
}

export const rafflesAdminService = {
  list: async (params?: {
    status?: string
    isTest?: boolean | string
    page?: number
    limit?: number
  }): Promise<AdminRafflesListResponse> => {
    const res = await api.get('/raffles/admin', { params })
    const body = res.data?.data ?? res.data
    if (Array.isArray(body)) {
      return {
        raffles: body,
        total: res.data?.total ?? body.length,
        page: res.data?.page ?? 1,
        totalPages: res.data?.totalPages ?? 1,
      }
    }
    return {
      raffles: body?.raffles ?? [],
      total: body?.total ?? 0,
      page: body?.page ?? 1,
      totalPages: body?.totalPages ?? 1,
    }
  },

  get: async (id: string): Promise<AdminRaffle> => {
    const res = await api.get(`/raffles/admin/${id}`)
    return (res.data?.data ?? res.data) as AdminRaffle
  },

  create: async (formData: FormData): Promise<AdminRaffle> => {
    const res = await api.post('/raffles/admin', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return (res.data?.data ?? res.data) as AdminRaffle
  },

  update: async (id: string, formData: FormData): Promise<AdminRaffle> => {
    const res = await api.patch(`/raffles/admin/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return (res.data?.data ?? res.data) as AdminRaffle
  },

  extend: async (id: string, minutes: number): Promise<AdminRaffle> => {
    const res = await api.patch(`/raffles/admin/${id}/extend`, { minutes })
    return (res.data?.data ?? res.data) as AdminRaffle
  },

  cancel: async (id: string, reason?: string): Promise<AdminRaffle> => {
    const res = await api.post(`/raffles/admin/${id}/cancel`, { reason })
    return (res.data?.data ?? res.data) as AdminRaffle
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/raffles/admin/${id}`)
  },

  // Roster unificado
  getRoster: async (): Promise<RosterResponse> => {
    const res = await api.get('/raffles/roster')
    const d = res.data?.data ?? {}
    const participants: RosterParticipant[] = Array.isArray(d.participants)
      ? d.participants
      : []
    return {
      participants,
      total: participants.length,
      activeCount: participants.filter((p) => p.isActive !== false).length,
    }
  },

  addToRoster: async (payload: {
    names?: string[]
    userId?: string
  }): Promise<AddToRosterResponse> => {
    const res = await api.post('/raffles/roster', payload)
    return (res.data?.data ?? res.data) as AddToRosterResponse
  },

  updateRosterParticipant: async (
    id: string,
    payload: { name?: string; isActive?: boolean }
  ): Promise<RosterParticipant> => {
    const res = await api.patch(`/raffles/roster/${id}`, payload)
    return (res.data?.data ?? res.data) as RosterParticipant
  },

  deleteRosterParticipant: async (id: string): Promise<void> => {
    await api.delete(`/raffles/roster/${id}`)
  },

  spin: async (id: string): Promise<SpinRaffleResponse> => {
    const res = await api.post(`/raffles/admin/${id}/spin`)
    return (res.data?.data ?? res.data) as SpinRaffleResponse
  },
}
