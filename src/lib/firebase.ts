import { initializeApp } from 'firebase/app'
import { getMessaging, getToken, isSupported, onMessage, type Messaging } from 'firebase/messaging'

const { appConfig, vapidKey, missingVariables } = __FIREBASE_MESSAGING_CONFIG__

if (missingVariables.length) {
  console.warn(`[Firebase] Las notificaciones push requieren estas variables: ${missingVariables.join(', ')}.`)
}

export function getPushAvailability() {
  const isIPhone = /iPhone|iPod/i.test(navigator.userAgent)
  const isInstalled = window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true

  if (isIPhone && !isInstalled) return 'install-required'
  if (!appConfig) return 'unconfigured'
  if (!window.isSecureContext || !('serviceWorker' in navigator) ||
      !('Notification' in window) || !('PushManager' in window)) return 'unsupported'

  return 'available'
}

let messaging: Promise<Messaging | null> | undefined

async function getFirebaseMessaging() {
  if (!appConfig || getPushAvailability() !== 'available') return null

  messaging ??= isSupported().then((supported) => (
    supported ? getMessaging(initializeApp(appConfig)) : null
  )).catch(() => null)

  return messaging
}

export async function registerFirebaseWorker() {
  if (!(await getFirebaseMessaging())) return

  try {
    // Usa el mismo alcance que emplea Firebase al registrar el token.
    await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/firebase-cloud-messaging-push-scope',
    })
  } catch {
    console.warn('[Firebase] No se pudo registrar el service worker de notificaciones.')
  }
}

export async function requestFcmToken(): Promise<string> {
  if (getPushAvailability() !== 'available') {
    throw new Error('Las notificaciones push no están disponibles en este dispositivo.')
  }

  // Safari necesita que la solicitud empiece dentro del clic o toque.
  const permission = Notification.permission === 'default'
    ? await Notification.requestPermission()
    : Notification.permission

  if (permission !== 'granted') {
    throw new Error(permission === 'denied'
      ? 'El permiso está bloqueado. Habilítalo en los ajustes del navegador o del dispositivo.'
      : 'No se concedió el permiso para recibir notificaciones.')
  }

  const msg = await getFirebaseMessaging()
  if (!msg) {
    throw new Error('Las notificaciones push no están disponibles en este dispositivo.')
  }
  if (Notification.permission !== 'granted') {
    throw new Error('No se concedió el permiso para recibir notificaciones.')
  }

  const token = await getToken(msg, { vapidKey }).catch(() => '')
  if (!token) throw new Error('No se pudieron activar las notificaciones en este dispositivo. Intenta de nuevo.')

  return token
}

export function onForegroundMessage(
  callback: (payload: { title?: string; body?: string }) => void,
): () => void {
  let disposed = false
  let unsubscribe: (() => void) | undefined

  void getFirebaseMessaging().then((msg) => {
    if (!msg || disposed) return

    unsubscribe = onMessage(msg, (payload) => {
      callback({
        title: payload.notification?.title ?? payload.data?.title,
        body: payload.notification?.body ?? payload.data?.body,
      })
    })
  })

  return () => {
    disposed = true
    unsubscribe?.()
  }
}
