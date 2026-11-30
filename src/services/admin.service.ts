import api from '@/lib/api'
import type { ApiResponse, SorteoCurrentData, AppointmentStats, AdminAppointment } from '@/types'

export interface AdminAppointmentsResponse {
  success?: boolean
  data: AdminAppointment[]
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export const adminService = {
  getAppointmentStats: async (): Promise<ApiResponse<AppointmentStats>> => {
    const response = await api.get('/appointments/stats')
    return response.data
  },

  getRecentAppointments: async (params?: {
    page?: number
    limit?: number
    status?: string
    date?: string
    q?: string
    sort?: 'recent' | 'time_asc' | 'date_desc'
  }): Promise<AdminAppointmentsResponse> => {
    const response = await api.get('/appointments/all', { params })
    return response.data
  },

  getCurrentRaffle: async (): Promise<ApiResponse<SorteoCurrentData>> => {
    const response = await api.get('/raffles/current')
    return response.data
  },

  updateAppointmentStatus: async (
    appointmentId: string,
    status: 'confirmed' | 'completed'
  ): Promise<ApiResponse<AdminAppointment>> => {
    const response = await api.patch(
      `/appointments/${appointmentId}/status`,
      { status }
    )
    return response.data
  },

  cancelAppointment: async (
    appointmentId: string,
    reason?: string
  ): Promise<ApiResponse<AdminAppointment>> => {
    const response = await api.patch(
      `/appointments/${appointmentId}/cancel-admin`,
      { cancelReason: reason || 'Cancelada por administrador' }
    )
    return response.data
  },
}
