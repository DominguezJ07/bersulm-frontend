import api from '@/lib/api'
import type {
  Appointment,
  TimeSlot,
  CreateAppointmentPayload,
  AppointmentQuote,
  BirthdayPerk,
  ApiResponse,
} from '@/types'

export const appointmentsService = {
  getBookingLimit: async (): Promise<{ active: number; max: number; canBook: boolean }> => {
    const response = await api.get<ApiResponse<{ active: number; max: number; canBook: boolean }>>(
      '/appointments/me/booking-limit',
    )
    return response.data.data
  },

  getAppointments: async (params?: {
    page?: number
    limit?: number
  }): Promise<ApiResponse<Appointment[]>> => {
    const response = await api.get('/appointments/user', { params })
    return response.data
  },
  createAppointment: async (
    appointment: CreateAppointmentPayload,
  ): Promise<ApiResponse<Appointment>> => {
    const response = await api.post('/appointments', appointment)
    return response.data
  },
  getAvailableSlots: async (
    date: string,
    serviceId?: string,
  ): Promise<ApiResponse<TimeSlot[]>> => {
    const response = await api.get('/appointments/slots', {
      params: { date, serviceId },
    })
    return response.data
  },

  cancelAppointment: async (
    id: string,
    reason?: string
  ): Promise<ApiResponse<Appointment>> => {
    const response = await api.put(`/appointments/${id}/cancel`,
      { reason: reason || '' })
    return response.data
  },
  getQuote: async (serviceId: string): Promise<ApiResponse<AppointmentQuote>> => {
    const response = await api.get('/appointments/quote', {
      params: { serviceId },
    })
    return response.data
  },
  getBirthdayPerk: async (): Promise<ApiResponse<BirthdayPerk>> => {
    const response = await api.get('/appointments/birthday-perk')
    return response.data
  },
}
