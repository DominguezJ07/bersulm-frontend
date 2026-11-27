export interface Birthday {
  month: number
  day: number
}

export interface User {
  _id: string
  id?: string
  name: string
  email: string
  phone?: string
  role?: 'user' | 'admin' | 'client'
  isAdmin?: boolean
  avatar?: string | null
  birthday?: Birthday | null
  memberCode?: string | null
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  phone: string
  password: string
  birthday?: Birthday | null
}

export interface AuthResponse {
  token: string
  user: User
}
