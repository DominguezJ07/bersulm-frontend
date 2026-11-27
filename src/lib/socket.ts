import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'
import { getAuthToken } from './api'

let socket: Socket | null = null
let isConnecting = false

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
  if (socket?.connected || isConnecting) return
  isConnecting = true

  if (socket) {
    socket.disconnect()
    socket = null
  }

  const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin

  socket = io(socketUrl, {
    auth: (cb: (data: { token: string | null }) => void) => {
      cb({ token: getAuthToken() })
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  })

  socket.on('connect', () => {
    isConnecting = false
  })

  socket.on('connect_error', () => {
    isConnecting = false
  })

  socket.on('raffle:voting-ended', (data) => {
    const prizeName = data.prize?.name || data.prizeName || data.winnerRewardName || data.winnerReward || '—'
    toast(
      `El premio del sorteo mensual es: ${prizeName}`,
      { icon: '🎉', duration: 8000 },
    )
    notify('raffle:voting-ended', data)
  })

  socket.on('raffle:winner', (data) => {
    notify('raffle:winner', data)
  })

  socket.on('raffle:you-won', (data) => {
    toast.success(`¡Felicidades! Has ganado el sorteo mensual`)
    notify('raffle:you-won', data)
  })

  socket.on('raffle:updated', (data) => {
    notify('raffle:updated', data)
  })

  socket.on('appearance:updated', (data) => {
    notify('appearance:updated', data)
  })

  socket.on('appointment:created', (data) => {
    notify('appointment:created', data)
  })

  socket.on('appointment:confirmed', (data) => {
    notify('appointment:confirmed', data)
  })

  socket.on('appointment:completed', (data) => {
    notify('appointment:completed', data)
  })

  socket.on('appointment:cancelled', (data) => {
    notify('appointment:cancelled', data)
  })

  socket.on('appointment:cancelled-by-admin', (data) => {
    notify('appointment:cancelled-by-admin', data)
  })

  socket.on('league:updated', (data) => {
    notify('league:updated', data)
  })

  socket.on('disconnect', () => {
    isConnecting = false
  })
}

export function disconnectSocket() {
  isConnecting = false
  if (socket) {
    socket.disconnect()
    socket = null
  }
  Object.keys(listeners).forEach((key) => {
    listeners[key] = []
  })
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
