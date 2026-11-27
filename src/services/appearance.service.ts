import api from '@/lib/api'
import type { ApiResponse } from '@/types/api'
import type {
  ActiveTheme,
  Theme,
  ThemeSchedule,
  ActivateThemePayload,
  CreateSchedulePayload,
  SuggestedSchedulesResponse,
} from '@/types/appearance'

export const appearanceService = {
  getActive: async (): Promise<ActiveTheme> => {
    const response = await api.get<ApiResponse<ActiveTheme>>('/appearance/active')
    return response.data.data
  },

  getThemes: async (): Promise<Theme[]> => {
    const response = await api.get<ApiResponse<Theme[]>>('/appearance/themes')
    return response.data.data
  },

  activate: async (payload: ActivateThemePayload): Promise<ActiveTheme> => {
    const response = await api.put<ApiResponse<ActiveTheme>>('/appearance/active', payload)
    return response.data.data
  },

  resetToAuto: async (): Promise<ActiveTheme> => {
    const response = await api.delete<ApiResponse<ActiveTheme>>('/appearance/active')
    return response.data.data
  },

  getSchedules: async (): Promise<ThemeSchedule[]> => {
    const response = await api.get<ApiResponse<ThemeSchedule[]>>('/appearance/schedules')
    return response.data.data
  },

  createSchedule: async (payload: CreateSchedulePayload): Promise<ThemeSchedule> => {
    const response = await api.post<ApiResponse<ThemeSchedule>>('/appearance/schedules', payload)
    return response.data.data
  },

  createSuggested: async (year: number): Promise<SuggestedSchedulesResponse> => {
    const response = await api.post<ApiResponse<SuggestedSchedulesResponse>>(
      '/appearance/schedules/suggested',
      { year }
    )
    return response.data.data
  },

  deleteSchedule: async (id: string): Promise<void> => {
    await api.delete(`/appearance/schedules/${id}`)
  },
}
