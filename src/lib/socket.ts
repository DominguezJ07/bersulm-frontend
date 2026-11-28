import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'
import { getAuthToken, refreshAccessToken } from './api'

let socket: Socket | null = null
let cancelRecovery: (() => void) | null = null

const RECONNECTION_DELAY = 1000
const MAX_RECONNECTION_DELAY = 10000

const listeners: Record<string, Function[]> = {
  'raffle:voting-ended': [],
  'raffle:winner': [],
  'raffle:you-won': [],
  'raffle:updated': [],
  'appointment:created': [],
  'appointment:confirmed': [],
  'appointment:completed': [],
  'appointment:cancelled': [],
  'appointment:cancelled-by-admin': [],
  'appearance:updated': [],
  'league:updated': [],
}

function notify(event: string, data: unknown) {
  listeners[event]?.forEach((fn) => fn(data))
}

export function connectSocket(_token?: string, _userId?: string) {
  if (!getAuthToken()) return
  if (socket) {
    if (!socket.connected && !socket.active) socket.connect()
    return
  }

  const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin

  const connection = io(socketUrl, {
    autoConnect: false,
    auth: (cb: (data: { token: string | null }) => void) => {
      cb({ token: getAuthToken() })
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: RECONNECTION_DELAY,
    reconnectionDelayMax: MAX_RECONNECTION_DELAY,
  })
  socket = connection

  let wasConnected = false
  let retryDelay = RECONNECTION_DELAY
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const canReconnect = () =>
    socket === connection && Boolean(getAuthToken()) && !connection.connected && !connection.active

  const reconnect = () => {
    if (canReconnect()) connection.connect()
  }

  const reconnectWhenVisible = () => {
    if (document.visibilityState === 'visible') reconnect()
  }

  const scheduleAuthRecovery = () => {
    if (retryTimer !== undefined || !canReconnect()) return

    retryTimer = setTimeout(async () => {
      retryTimer = undefined
      if (!canReconnect()) return

      try {
        await refreshAccessToken()
        reconnect()
      } catch {
        scheduleAuthRecovery()
      }
    }, retryDelay)
    retryDelay = Math.min(retryDelay * 2, MAX_RECONNECTION_DELAY)
  }

  window.addEventListener('bersulm:token-refreshed', reconnect)
  window.addEventListener('online', reconnect)
  document.addEventListener('visibilitychange', reconnectWhenVisible)
  cancelRecovery = () => {
    clearTimeout(retryTimer)
    window.removeEventListener('bersulm:token-refreshed', reconnect)
    window.removeEventListener('online', reconnect)
    document.removeEventListener('visibilitychange', reconnectWhenVisible)
  }

  connection.on('connect', () => {
    if (import.meta.env.DEV) console.info('[Socket] connect')
    clearTimeout(retryTimer)
    retryTimer = undefined
    retryDelay = RECONNECTION_DELAY
    if (wasConnected) notify('socket:resync', undefined)
    wasConnected = true
  })

  connection.on('connect_error', (error) => {
    const unauthorized = error.message === 'unauthorized'
    if (import.meta.env.DEV) {
      console.info('[Socket] connect_error', unauthorized ? 'unauthorized' : 'connection failed')
    }
    if (unauthorized) scheduleAuthRecovery()
  })

  connection.on('raffle:voting-ended', (data) => {
    const prizeName = data.prize?.name || data.prizeName || data.winnerRewardName || data.winnerReward || '—'
    toast(
      `El premio del sorteo mensual es: ${prizeName}`,
      { icon: '🎉', duration: 8000 },
    )
    notify('raffle:voting-ended', data)
  })

  connection.on('raffle:winner', (data) => {
    notify('raffle:winner', data)
  })

  connection.on('raffle:you-won', (data) => {
    toast.success(`¡Felicidades! Has ganado el sorteo mensual`)
    notify('raffle:you-won', data)
  })

  connection.on('raffle:updated', (data) => {
    notify('raffle:updated', data)
  })

  connection.on('appearance:updated', (data) => {
    notify('appearance:updated', data)
  })

  connection.on('appointment:created', (data) => {
    notify('appointment:created', data)
  })

  connection.on('appointment:confirmed', (data) => {
    notify('appointment:confirmed', data)
  })

  connection.on('appointment:completed', (data) => {
    notify('appointment:completed', data)
  })

  connection.on('appointment:cancelled', (data) => {
    notify('appointment:cancelled', data)
  })

  connection.on('appointment:cancelled-by-admin', (data) => {
    notify('appointment:cancelled-by-admin', data)
  })

  connection.on('league:updated', (data) => {
    notify('league:updated', data)
  })

  connection.on('disconnect', (reason) => {
    if (import.meta.env.DEV) console.info('[Socket] disconnect', reason)
  })
  connection.connect()
}

export function disconnectSocket() {
  cancelRecovery?.()
  cancelRecovery = null
  socket?.disconnect()
  socket = null
}

export function onSocketEvent<T = any>(
  event: string,
  handler: (data: T) => void
): () => void {
  if (!listeners[event]) listeners[event] = []
  listeners[event].push(handler as Function)
  return () => {
    listeners[event] =
      listeners[event]?.filter((fn) => fn !== handler) ?? []
  }
}

export function getSocket(): Socket | null {
  return socket
}
