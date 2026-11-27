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
