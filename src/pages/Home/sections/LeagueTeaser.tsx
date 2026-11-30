import { Link } from 'react-router-dom'
import { Medal, ArrowRight, Trophy, Sparkles } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import type { LeagueCurrentData } from '@/types/league'

interface LeagueTeaserProps {
  current?: LeagueCurrentData | null
  isLoggedIn: boolean
}

function getMonthName(seasonStr?: string): string {
  if (!seasonStr) return 'este Mes'
  const [year, month] = seasonStr.split('-').map(Number)
  if (!year || !month) return 'este Mes'
  const date = new Date(year, month - 1, 1)
  const monthName = date.toLocaleDateString('es-CO', { month: 'long' })
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

export function LeagueTeaser({ current, isLoggedIn }: LeagueTeaserProps) {
  if (!current) return null

  const monthName = getMonthName(current.season)
  const me = current.me
  const firstPrize = current.prizes?.find((p) => p.position === 1)

  return (
    <section className="pb-24 max-sm:py-2.5">
      <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)]">
        <div className="mobile-card mobile-hero relative overflow-hidden rounded-[2rem] border border-gold/30 bg-gradient-to-br from-gold/15 via-[var(--bg-secondary)] to-[var(--bg-secondary)] p-7 sm:p-10 shadow-lg shadow-gold/5">
          {/* Fondo sutil decorativo */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 max-sm:gap-3">
            <div className="space-y-3 max-w-xl max-sm:space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gold-text)]">
                <Medal size={14} className="text-gold" />
                <span>Liga del mes</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Liga de {monthName}
              </h2>

              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {isLoggedIn && me && me.points > 0 ? (
                  <span>
                    Vas en la posición <strong className="text-[var(--gold-text)]">#{me.position}</strong> con{' '}
                    <strong className="text-[var(--gold-text)]">{me.points.toLocaleString('es-CO')} pts</strong>.
                    {me.position <= 3 ? ' ¡Estás en el podio!' : ' ¡Sigue sumando para alcanzar el top 3!'}
                  </span>
                ) : isLoggedIn ? (
                  'Aún no tienes puntos este mes. Reserva tu próximo corte o compra productos y empieza a escalar el ranking.'
                ) : (
                  'Acumula puntos con cada corte y compra de producto. Compite por premios exclusivos de la barbería.'
                )}
              </p>

              {firstPrize && (
                <div className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-primary)]/70 px-3.5 py-2 border border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                  <Trophy size={14} className="text-gold shrink-0" />
                  <span>
                    Premio 1.er lugar: <strong className="text-[var(--text-primary)]">{firstPrize.title}</strong>
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3 max-sm:gap-2 shrink-0">
              <Link
                to={ROUTES.LEAGUE}
                className="mobile-primary-action inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-bold text-on-accent shadow-md transition hover:brightness-110 active:scale-95"
              >
                <Sparkles size={16} />
                <span>Ver clasificación</span>
                <ArrowRight size={16} />
              </Link>

              {isLoggedIn && (!me || me.points <= 0) && (
                <Link
                  to={ROUTES.RESERVAS}
                  className="mobile-secondary-action inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-5 py-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-gold"
                >
                  <span>Reservar para sumar</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
