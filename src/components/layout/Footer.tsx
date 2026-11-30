import { useNavigate } from 'react-router-dom'
import { CalendarDays, Home, Scissors, Settings, Wallet, Phone, Mail, MapPin, Clock } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { LogoOrnament, DecorStrip } from '@/components/season'
import logoBersulm from '@/assets/logo-bersulm-512.png'

const navLinks = [
  { label: 'Inicio', path: ROUTES.HOME, Icon: Home },
  { label: 'Servicios', path: ROUTES.SERVICES, Icon: Scissors },
  { label: 'Reservas', path: ROUTES.RESERVAS, Icon: CalendarDays },
  { label: 'Fidelidad', path: ROUTES.LOYALTY, Icon: Wallet },
  { label: 'Ajustes', path: ROUTES.SETTINGS, Icon: Settings },
]

const servicesLinks = [
  'Corte Clásico',
  'Corte + Barba',
  'Afeitado Clásico',
  'Coloración',
  'Diseño de Cejas',
]

export function Footer() {
  const navigate = useNavigate()

  return (
    <footer className="relative bg-surface-dark text-[var(--text-primary)]">
      <DecorStrip position="footer" />
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)] py-10 max-sm:py-5 sm:px-6 lg:px-8">
        <div className="grid gap-y-8 gap-x-0 max-sm:gap-y-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-[14px] uppercase tracking-[0.35em] text-gold">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full">
                <img src={logoBersulm} alt="BERSULM" className="h-full w-full rounded-full object-contain drop-shadow-md" />
                <LogoOrnament />
              </div>
              <span className="font-medium">BERSULM</span>
            </div>
            <p className="text-[14px] leading-7 text-[var(--text-secondary)]">Lo sublime va en el corazón</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-[14px] font-medium uppercase tracking-[0.35em] text-gold">Navegación</h3>
            <ul className="text-[14px] text-[var(--text-secondary)] max-sm:grid max-sm:grid-cols-4 max-sm:gap-2 sm:space-y-3">
              {navLinks.map(({ label, path, Icon }) => (
                <li key={label} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate(path)}
                    className="text-left font-medium text-[var(--text-secondary)] transition hover:text-gold max-sm:focus-visible:outline-2 max-sm:focus-visible:outline-offset-2 max-sm:focus-visible:outline-gold max-sm:flex max-sm:h-full max-sm:min-h-11 max-sm:w-full max-sm:flex-col max-sm:items-center max-sm:gap-1 max-sm:rounded-[14px] max-sm:p-1 max-sm:text-center"
                  >
                    <span aria-hidden="true" className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-tertiary)] max-sm:flex">
                      <Icon size={22} />
                    </span>
                    <span className="max-sm:line-clamp-2 max-sm:text-xs max-sm:leading-tight">{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-[14px] font-medium uppercase tracking-[0.35em] text-gold">Servicios</h3>
            <ul className="space-y-3 text-[14px] text-[var(--text-secondary)]">
              {servicesLinks.map((service) => (
                <li key={service}>
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.SERVICES)}
                    className="text-left transition font-medium text-[var(--text-secondary)] hover:text-gold"
                  >
                    {service}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-[14px] font-medium uppercase tracking-[0.35em] text-gold">Contacto</h3>
            <div className="space-y-3 text-[14px] text-[var(--text-secondary)]">
              <div className="flex items-center gap-3">
                <Phone size={18} className="text-gold" />
                <span>+34 612 345 678</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-gold" />
                <span>contacto@bersulm.com</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-gold" />
                <span>Calle Principal 123, Madrid</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-gold" />
                <span>Lun - Sab: 9:00 - 19:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gold pt-6 max-sm:mt-5 max-sm:pt-3 text-center text-[12px] text-[var(--text-muted)]">
          &copy; 2026 BERSULM. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  )
}
