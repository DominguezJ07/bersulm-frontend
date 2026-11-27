export const ROUTES = {
  HOME: '/',
  SERVICES: '/servicios',
  RESERVAS: '/reservas',
  SORTEO: '/sorteo',
  LEAGUE: '/liga',
  LOYALTY: '/fidelidad',
  LOYALTY_MINIGAME: '/fidelidad/minijuego',
  SETTINGS: '/ajustes',
  LOGIN: '/login',
  REGISTER: '/register',
  ADMIN: '/admin',
  ADMIN_CLIENTS: '/admin/clientes',
  ADMIN_LEAGUE: '/admin/liga',
} as const

export type RouteKey = keyof typeof ROUTES
