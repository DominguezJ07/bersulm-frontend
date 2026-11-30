import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Clock, Sparkles, ChevronRight, LogIn, Calendar } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import type { LeagueCurrentData } from '@/types/league'

interface LeagueHeroProps {
  current?: LeagueCurrentData
  isAuthenticated: boolean
  isLoading?: boolean
}

function getMonthName(seasonStr?: string): string {
  if (!seasonStr) return 'este Mes'
  const [year, month] = seasonStr.split('-').map(Number)
  if (!year || !month) return 'este Mes'
  const date = new Date(year, month - 1, 1)
  const monthName = date.toLocaleDateString('es-CO', { month: 'long' })
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

function formatCountdown(endsAt?: string): {
  days: number
  hours: number
  minutes: number
  isEnded: boolean
} {
  if (!endsAt) return { days: 0, hours: 0, minutes: 0, isEnded: true }
  const diff = new Date(endsAt).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, isEnded: true }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  return { days, hours, minutes, isEnded: false }
}

export function LeagueHero({ current, isAuthenticated, isLoading }: LeagueHeroProps) {
  const [time, setTime] = useState(() => formatCountdown(current?.endsAt))

  useEffect(() => {
    if (!current?.endsAt) return
    setTime(formatCountdown(current.endsAt))

    const interval = setInterval(() => {
      setTime(formatCountdown(current.endsAt))
    }, 60000)

    return () => clearInterval(interval)
  }, [current?.endsAt])

  const monthName = getMonthName(current?.season)
  const me = current?.me
  const hasPoints = Boolean(me && me.points > 0)
  const position = me?.position ?? null

  // Cálculo de puntos para top 3
  const top3Points =
    current?.top?.find((u) => u.position === 3)?.points ??
    current?.top?.[2]?.points ??
    0
  const pointsToTop3 = me ? Math.max(1, top3Points - me.points + 1) : 0

  return (
    <section className="mobile-card mobile-hero relative overflow-hidden rounded-3xl border border-[var(--border-color)] bg-gradient-to-b from-[var(--bg-secondary)] via-[var(--bg-secondary)] to-[var(--bg-primary)] p-3 sm:p-8 shadow-sm">
      {/* Resplandor decorativo */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 max-sm:bottom-0 rounded-full bg-gold/5 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-6 max-sm:gap-3">
        {/* Cabecera: Eyebrow + Título + Countdown */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Liga Bersulm
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Liga de {monthName}
            </h1>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              Suma puntos con tus citas y productos. ¡Compite por premios mensuales!
            </p>
          </div>

          {/* Cuenta regresiva compacta */}
          {current?.endsAt && (
            <div
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-2xl border border-gold/30 bg-gold/10 px-3.5 py-2 text-xs font-semibold text-[var(--gold-text)] shadow-xs"
              aria-label={
                time.isEnded
                  ? 'Temporada finalizada'
                  : `Tiempo restante de la temporada: ${time.days} días, ${time.hours} horas y ${time.minutes} minutos`
              }
            >
              <Clock size={15} className="shrink-0 text-gold" />
              {time.isEnded ? (
                <span>Temporada finalizada</span>
              ) : (
                <span className="tabular-nums">
                  {time.days}d · {time.hours}h · {time.minutes}m restantes
                </span>
              )}
            </div>
          )}
        </div>

        {/* Tarjeta del usuario (con sesión) o CTA de inicio de sesión */}
        {isLoading ? (
          <div className="h-32 w-full animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
        ) : isAuthenticated ? (
          <div className="mobile-card rounded-2xl border border-gold/30 bg-gradient-to-r from-gold/15 via-gold/10 to-transparent p-3 sm:p-6 shadow-sm">
            <div className="flex flex-col gap-4 max-sm:gap-2 sm:flex-row sm:items-center sm:justify-between">
              {/* Puntos y Posición */}
              <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                    Tus puntos
                  </span>
                  <span className="text-3xl sm:text-4xl font-extrabold tabular-nums text-gold">
                    {me?.points ?? 0}{' '}
                    <span className="text-sm font-semibold text-[var(--text-secondary)]">
                      pts
                    </span>
                  </span>
                </div>

                <div className="h-10 w-px bg-[var(--border-color)]" />

                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                    Tu posición
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                    {position ? (
                      <>
                        <span className="text-gold">#</span>
                        {position}
                      </>
                    ) : (
                      <span className="text-sm font-normal text-[var(--text-muted)]">
                        —
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Mensaje motivador según la posición o falta de puntos */}
              <div className="sm:text-right">
                {!hasPoints ? (
                  <div className="space-y-2">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Aún no tienes puntos este mes · Reserva y empieza a sumar
                    </p>
                    <Link
                      to={ROUTES.RESERVAS}
                      className="mobile-primary-action inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-on-accent shadow-md shadow-gold/25 transition hover:brightness-110"
                    >
                      <Calendar size={14} />
                      <span>Reservar cita</span>
                    </Link>
                  </div>
                ) : position && position <= 3 ? (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-3.5 py-2 text-xs font-bold text-green-400">
                    <Trophy size={16} />
                    <span>¡Estás en el podio! 🏆</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center sm:justify-end gap-1.5">
                      <Sparkles size={14} className="text-gold" />
                      <span>Te faltan {pointsToTop3} pts para el top 3</span>
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      ¡Sigue sumando con tus cortes y productos!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border max-sm:gap-2 max-sm:rounded-[14px] max-sm:p-3 border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[var(--text-primary)]">
                ¿Quieres saber qué puesto ocupas en la tabla?
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Inicia sesión para ver tus puntos acumulados y tu posición actual en la Liga.
              </p>
            </div>
            <Link
              to={ROUTES.LOGIN}
              className="mobile-primary-action inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-on-accent shadow-md shadow-gold/25 transition hover:brightness-110 shrink-0"
            >
              <LogIn size={14} />
              <span>Inicia sesión para ver tus puntos</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

