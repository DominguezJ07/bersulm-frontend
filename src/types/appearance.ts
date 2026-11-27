export interface Palette {
  accent: string
  accentText: string
  onAccent: string
  bgPrimary: string
  bgSecondary: string
  bgTertiary: string
  bgCard: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  border: string
}

export interface Decor {
  announcement: string | null
  heroEyebrow: string | null
  heroImageUrl: string | null
}

export interface Theme {
  key: string
  name: string
  description?: string
  dark: Palette
  light: Palette
  decor: Decor
}

export interface ActiveTheme {
  key: string
  name: string
  source: 'manual' | 'schedule' | 'default'
  validUntil: string | null
  dark: Palette
  light: Palette
  decor: Decor
}

export interface ThemeSchedule {
  _id: string
  themeKey: string
  label?: string
  startsAt: string
  endsAt: string
}

export interface ActivateThemePayload {
  themeKey: string
  until: string | null
}

export interface CreateSchedulePayload {
  themeKey: string
  label?: string
  startDate: string
  endDate: string
}

export interface SuggestedSchedulesResponse {
  created: number
  skipped: number
}
