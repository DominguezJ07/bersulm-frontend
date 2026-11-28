import { Link } from 'react-router-dom'
import { Sparkles, Scissors, ShoppingBag, Gift, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import type { Service } from '@/types'

interface HowToEarnProps {
  services?: Service[]
  isLoading?: boolean
}

export function HowToEarn({ services = [], isLoading }: HowToEarnProps) {
  const pointServices = services.filter((s) => (s.leaguePoints ?? 0) > 0)

  return (
    <section aria-labelledby="how-to-earn-heading" className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles size={20} className="text-gold" />
        <h2 id="how-to-earn-heading" className="text-xl font-bold text-[var(--text-primary)]">
          Cómo ganar puntos
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Servicios de la barbería */}
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-3 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 sm:size-9 items-center justify-center rounded-xl bg-gold/15 text-gold border border-gold/30">
                <Scissors size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">
                  Citas y servicios
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Cada corte o arreglo suma puntos
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-6 rounded-lg bg-[var(--bg-tertiary)]" />
                <div className="h-6 rounded-lg bg-[var(--bg-tertiary)]" />
              </div>
            ) : pointServices.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {pointServices.slice(0, 4).map((s) => (
                  <li
                    key={s._id}
                    className="flex items-center justify-between rounded-xl bg-[var(--bg-primary)] px-3 py-1.5"
                  >
                    <span className="truncate">{s.name}</span>
                    <span className="font-bold text-gold shrink-0 ml-2">
                      +{s.leaguePoints} pts
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-secondary)]">
                Completa tus citas reservadas para acumular puntos automáticamente al finalizar.
              </p>
            )}
          </div>

          <Link
            to={ROUTES.RESERVAS}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline pt-2"
          >
            <span>Reservar ahora</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* 2. Productos de la tienda */}
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-3 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 sm:size-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">
                  Productos de la tienda
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Ceras, pomadas, aceites y más
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Adquiere tus productos de cuidado personal en la barbería. El barbero registrará tu compra con tu código y recibirás los puntos en tu cuenta.
            </p>
          </div>

          <a
            href="#productos-liga"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline pt-2"
          >
            <span>Ver catálogo de puntos</span>
            <ArrowRight size={13} />
          </a>
        </div>

        {/* 3. Bonos especiales */}
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-3 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 sm:size-9 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400 border border-pink-500/30">
                <Gift size={18} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">
                  Bonos especiales
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Recompensas y ocasiones
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Participa en dinámicas exclusivas, celebra tu cumpleaños con nosotros y aprovecha días especiales con multiplicadores de puntos.
            </p>
          </div>

          <span className="text-[11px] font-semibold text-[var(--text-muted)] pt-2">
            Otorgados directamente por la barbería
          </span>
        </div>
      </div>
    </section>
  )
}

