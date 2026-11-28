import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { Home, Scissors, CalendarDays, Trophy, Medal, Wallet, Settings, ChevronUp, X, Bell, LayoutDashboard, Users } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useAdminNotifications } from '@/hooks/useAdminNotifications'
import { AdminNotificationsPanel } from '@/components/AdminNotificationsPanel'
import { ROUTES } from '@/constants/routes'
import { LogoOrnament, DecorStrip } from '@/components/season'
import logoBersulm from '@/assets/logo-bersulm-512.png'

const mainTabs = [
  { label: 'Inicio', path: ROUTES.HOME, Icon: Home },
  { label: 'Servicios', path: ROUTES.SERVICES, Icon: Scissors },
  { label: 'Reservas', path: ROUTES.RESERVAS, Icon: CalendarDays },
  { label: 'Liga', path: ROUTES.LEAGUE, Icon: Medal },
  { label: 'Fidelidad', path: ROUTES.LOYALTY, Icon: Wallet },
]

const moreTabs = [
  { label: 'Sorteo', path: ROUTES.SORTEO, Icon: Trophy },
  { label: 'Ajustes', path: ROUTES.SETTINGS, Icon: Settings },
]

const desktopTabs = [
  { label: 'Inicio', path: ROUTES.HOME },
  { label: 'Servicios', path: ROUTES.SERVICES },
  { label: 'Reservas', path: ROUTES.RESERVAS },
  { label: 'Liga', path: ROUTES.LEAGUE },
  { label: 'Sorteo', path: ROUTES.SORTEO },
  { label: 'Fidelidad', path: ROUTES.LOYALTY },
  { label: 'Ajustes', path: ROUTES.SETTINGS },
]

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const [showNotifications, setShowNotifications] =
    useState<'desktop' | 'mobile' | null>(null)
  const { unreadCount } = useAdminNotifications()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (moreOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [moreOpen])

  return (
    <header
      className={`relative sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? 'shadow-lg shadow-black/20' : ''
      }`}
    >
      {/* Desktop header */}
      <div className="relative hidden border-b border-[var(--border-color)] bg-surface-dark/95 backdrop-blur-md md:flex">
        <div className="mx-auto flex w-full max-w-[var(--container-max)] items-center justify-between px-[var(--page-px)] py-4">
          <NavLink to={ROUTES.HOME} className="flex items-center gap-3 text-base uppercase tracking-[0.35em] text-gold">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-full">
              <img src={logoBersulm} alt="BERSULM" className="h-full w-full rounded-full object-contain drop-shadow-md" />
              <LogoOrnament />
            </div>
            <span className="hidden font-medium sm:inline">BERSULM</span>
          </NavLink>

          <nav>
            <ul className="flex items-center gap-1 lg:gap-8">
              {desktopTabs.map(({ label, path }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    className={({ isActive }: { isActive: boolean }) =>
                      `rounded-full px-3 py-2 text-sm font-medium transition lg:px-4 ${
                        isActive
                          ? 'bg-gold/10 text-gold'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
              {isAdmin && (
                <>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN_CLIENTS}
                      className={({ isActive }: { isActive: boolean }) =>
                        `rounded-full px-3 py-2 text-sm font-medium transition lg:px-4 ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      Clientes
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN_LEAGUE}
                      className={({ isActive }: { isActive: boolean }) =>
                        `rounded-full px-3 py-2 text-sm font-medium transition lg:px-4 ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      Liga admin
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN}
                      className={({ isActive }: { isActive: boolean }) =>
                        `rounded-full px-3 py-2 text-sm font-medium transition lg:px-4 ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      Admin
                    </NavLink>
                  </li>
                </>
              )}
            </ul>
          </nav>

          {isAdmin && (
            <div className="relative">
              <button
                type="button"
                aria-label="Notificaciones"
                aria-expanded={showNotifications === 'desktop'}
                onClick={() =>
                  setShowNotifications((prev) => prev === 'desktop' ? null : 'desktop')}
                className="relative flex h-10 w-10 items-center
                  justify-center rounded-full border
                  border-[var(--border-color)]
                  bg-[var(--bg-secondary)] text-[var(--text-secondary)]
                  transition hover:border-gold hover:text-gold"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1
                    flex h-5 w-5 items-center justify-center
                    rounded-full bg-gold text-xs font-bold
                    text-on-accent">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AdminNotificationsPanel
                isOpen={showNotifications === 'desktop'}
                onClose={() => setShowNotifications(null)}
              />
            </div>
          )}

          {!isAdmin && <div className="w-16" />}
        </div>
        <DecorStrip position="header" />
      </div>

      {/* Mobile bottom nav */}
      <nav className="border-t border-[var(--border-color)] bg-surface-dark md:hidden">
        <ul className="mobile-bottom-nav mx-auto flex min-w-0 max-w-lg items-center justify-around pt-2">
          {mainTabs.map(({ label, path, Icon }) => (
            <li key={path} className="min-w-0 flex-1">
              <NavLink
                to={path}
                className={({ isActive }: { isActive: boolean }) =>
                  `flex flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[10px] font-semibold transition sm:text-[11px] ${
                    isActive
                      ? 'bg-surface-light text-gold'
                      : 'text-[var(--text-secondary)] hover:bg-surface-light/50 hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <Icon size={20} className="mb-0.5" />
                <span className="max-w-full truncate">{label}</span>
              </NavLink>
            </li>
          ))}

          <li className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`relative flex w-full flex-col items-center justify-center rounded-2xl px-1 py-1.5 text-[10px] font-semibold transition sm:text-[11px] ${
                moreOpen
                  ? 'bg-surface-light text-gold'
                  : 'text-[var(--text-secondary)] hover:bg-surface-light/50 hover:text-[var(--text-primary)]'
              }`}
            >
              <ChevronUp size={20} className="mb-0.5" />
              <span>Más</span>
              {isAdmin && unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} notificaciones sin leer`}
                  className="absolute right-1 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-0.5 text-on-accent"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </li>
        </ul>
      </nav>

      {/* "Más" bottom sheet overlay */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMoreOpen(false)}
          />
          <div className="mobile-menu-sheet absolute bottom-0 left-0 right-0 animate-slide-up rounded-t-3xl border-t border-gold/20 bg-surface-dark pt-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                Más opciones
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--text-primary)]/10 text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/20 hover:text-[var(--text-primary)]"
              >
                <X size={18} />
              </button>
            </div>
            <ul className="space-y-2">
              {moreTabs.map(({ label, path, Icon }) => (
                <li key={path}>
                  <NavLink
                    to={path}
                    onClick={() => setMoreOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-4 rounded-2xl px-5 py-4 text-base font-medium transition ${
                        isActive
                          ? 'bg-gold/10 text-gold'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    <Icon size={22} />
                    {label}
                  </NavLink>
                </li>
              ))}
              {isAdmin && (
                <>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false)
                        setShowNotifications('mobile')
                      }}
                      className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-base font-medium text-[var(--text-secondary)] transition hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-gold"
                    >
                      <Bell size={22} />
                      Notificaciones
                    </button>
                  </li>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN_CLIENTS}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-4 rounded-2xl px-5 py-4 text-base font-medium transition ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      <Users size={22} />
                      Clientes
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN_LEAGUE}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-4 rounded-2xl px-5 py-4 text-base font-medium transition ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      <Medal size={22} />
                      Liga admin
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to={ROUTES.ADMIN}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-4 rounded-2xl px-5 py-4 text-base font-medium transition ${
                          isActive
                            ? 'bg-gold/10 text-gold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/5 hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      <LayoutDashboard size={22} />
                      Panel admin
                    </NavLink>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      )}
      {isAdmin && showNotifications === 'mobile' && (
        <div className="md:hidden">
          <AdminNotificationsPanel isOpen onClose={() => setShowNotifications(null)} />
        </div>
      )}
    </header>
  )
}
