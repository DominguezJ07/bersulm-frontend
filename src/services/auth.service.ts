import { AxiosError } from 'axios'
import api from '@/lib/api'
import type { LoginPayload, RegisterPayload, AuthResponse, ApiResponse, User, Birthday } from '@/types'

export const authService = {
  login: async (credentials: LoginPayload): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },
  register: async (payload: RegisterPayload): Promise<ApiResponse<AuthResponse>> => {
    const response = await api.post('/auth/register', payload)
    if (!response.data?.success) {
      throw new AxiosError('Error del servidor al crear la cuenta', undefined, response.config, undefined, response)
    }
    return response.data
  },
  me: async (): Promise<User> => {
    const r = await api.get('/auth/me')
    return r.data?.data ?? r.data
  },
  sendFcmToken: async (fcmToken: string): Promise<void> => {
    await api.post('/auth/fcm-token', { fcmToken })
  },
  updateProfile: async (data: {
    name: string
    phone?: string
  }): Promise<ApiResponse<User>> => {
    const response = await api.put('/auth/profile', data)
    return response.data
  },
  changePassword: async (data: {
    currentPassword: string
    newPassword: string
  }): Promise<ApiResponse<{ message: string }>> => {
    const response = await api.put('/auth/password', data)
    return response.data
  },
  updateAvatar: async (file: File): Promise<ApiResponse<User>> => {
    const formData = new FormData()
    formData.append('avatar', file)
    const response = await api.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },
  setBirthday: async (birthday: Birthday | null): Promise<ApiResponse<User>> => {
    const response = await api.patch('/auth/profile/birthday', { birthday })
    return response.data
  },
}
