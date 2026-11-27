import { STORAGE_KEYS } from '@/constants/storage'

export const AUTH_EXPIRED_EVENT = 'bersulm:auth-expired'

export function clearStoredSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.TOKEN)
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
    localStorage.removeItem('bersulm_voted_reward')
  } catch {
    // ignorar error de acceso a localStorage
  }
}

export function isTokenExpired(token: string | null): boolean {
  if (!token || token.trim() === '') {
    return true
  }

  try {
    const parts = token.split('.')
    if (parts.length < 2 || !parts[1]) {
      return true
    }

    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const pad = base64.length % 4
    if (pad) {
      base64 += '='.repeat(4 - pad)
    }

    const payload = JSON.parse(atob(base64))
    if (typeof payload.exp !== 'number') {
      return true
    }

    return payload.exp * 1000 <= Date.now() + 10000
  } catch {
    return true
  }
}

export function notifyAuthExpired(): void {
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
}
