export interface Appointment {
  _id: string
  userId: string
  serviceId: string
  date: string
  time: string
  totalPrice?: number | string
  originalPrice?: number | string
  discountPercent?: number
  discountReason?: 'birthday' | null
  notes?: string
  cancelReason?: string
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  service?: { _id: string; name: string; category?: string; durationMin?: number } | null
}

export interface TimeSlot {
  time: string
  slot?: string
  available: boolean
}

export interface AppointmentQuote {
  originalPrice: number
  discountPercent: number
  discountAmount: number
  finalPrice: number
  reason?: string | null
}

export interface BirthdayPerk {
  isBirthday: boolean
  available: boolean
  discountPercent: number
  eligibleCategories?: string[]
  today: string
}

export interface CreateAppointmentPayload {
  serviceId: string
  date: string
  time: string
  notes?: string
}
