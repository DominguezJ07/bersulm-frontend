export interface AppointmentStats {
  total: number
  thisMonth: number
  today?: number
  byStatus: {
    pending: number
    confirmed: number
    completed: number
    cancelled: number
  }
}

export interface AdminAppointment {
  _id: string
  userId: {
    _id?: string
    name: string
    email: string
    phone?: string
  } | string
  serviceId: {
    _id?: string
    name: string
    price?: number
    durationMin?: number
  } | string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  totalPrice?: number
  originalPrice?: number
  discountPercent?: number
  discountReason?: 'birthday' | null
  cancelReason?: string
  leaguePointsAwarded?: number
  createdAt?: string
}

export interface AdminDashboardData {
  stats: AppointmentStats | null
  recentAppointments: AdminAppointment[]
  totalAppointments: number
  raffle: import('./reward').SorteoCurrentData | null
}
