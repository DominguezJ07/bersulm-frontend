import api from '@/lib/api'
import type {
  AdminClientDetail,
  AdminClientsListParams,
  AdminClientsListResponse,
  AdminClientsSummary,
  AdminUserStatusUpdateResponse,
  BackfillCodesResponse,
  Birthday,
} from '@/types/adminUsers'

export const adminUsersService = {
  list: async (params?: AdminClientsListParams): Promise<AdminClientsListResponse> => {
    const res = await api.get('/auth/admin/users', { params })
    return {
      clients: res.data.data,
      pagination: res.data.pagination,
    }
  },

  summary: async (): Promise<AdminClientsSummary> => {
    const res = await api.get('/auth/admin/users/summary')
    return res.data.data
  },

  detail: async (id: string): Promise<AdminClientDetail> => {
    const res = await api.get(`/auth/admin/users/${id}`)
    return res.data.data
  },

  setStatus: async (id: string, isActive: boolean): Promise<AdminUserStatusUpdateResponse> => {
    const res = await api.patch(`/auth/admin/users/${id}/status`, { isActive })
    return res.data.data
  },

  setBirthday: async (id: string, birthday: Birthday) => {
    const res = await api.patch(`/auth/admin/users/${id}/birthday`, { birthday })
    return res.data.data
  },

  backfillCodes: async (): Promise<BackfillCodesResponse> => {
    const res = await api.post('/auth/admin/users/member-codes/backfill')
    return res.data.data
  },
}
