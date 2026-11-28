import { Medal, Trophy, User as UserIcon } from 'lucide-react'
import type { LeagueRankingUser, LeagueMe } from '@/types/league'

interface RankingListProps {
  top?: LeagueRankingUser[]
  me?: LeagueMe | null
  currentUserId?: string
  myMemberCode?: string | null
  myDisplayName?: string
  isLoading?: boolean
}

function getInitials(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return parts[0].slice(0, 2).toUpperCase()
}

export function RankingList({
  top = [],
  me,
  currentUserId,
  myMemberCode,
  myDisplayName = 'Tú',
  isLoading,
}: RankingListProps) {
  const top20 = top.slice(0, 20)
  const isMeInTop20 = top20.some(
    (u) =>
      (currentUserId && u.userId === currentUserId) ||
      (me && u.position === me.position && u.points === me.points)
  )

  const showMeOutsideTop20 = Boolean(
    me && me.position > 20 && me.points > 0 && !isMeInTop20
  )

  return (
    <section aria-labelledby="ranking-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Medal size={20} className="text-gold" />
          <h2 id="ranking-heading" className="text-xl font-bold text-[var(--text-primary)]">
            Tabla de clasificación
          </h2>
        </div>
        <span className="text-xs font-semibold text-[var(--text-muted)]">
          Top 20 de la temporada
        </span>
      </div>

      <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-[var(--bg-tertiary)]" />
                  <div className="space-y-1">
                    <div className="h-3.5 w-28 rounded bg-[var(--bg-tertiary)]" />
                    <div className="h-2.5 w-16 rounded bg-[var(--bg-tertiary)]" />
                  </div>
                </div>
                <div className="h-4 w-14 rounded bg-[var(--bg-tertiary)]" />
              </div>
            ))}
          </div>
        ) : top20.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Trophy size={36} className="mx-auto text-gold/30" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Todavía nadie suma puntos este mes. ¡Sé el primero!
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Reserva tu cita hoy o adquiere productos para liderar la tabla.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {top20.map((item) => {
              const isMe =
                (currentUserId && item.userId === currentUserId) ||
                (me && item.position === me.position && item.points === me.points)

              return (
                <div
                  key={`${item.position}-${item.userId || item.displayName}`}
                  className={`flex items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 transition ${
                    isMe
                      ? 'border-l-4 border-l-[var(--gold-text)] bg-gold/10'
                      : 'hover:bg-[var(--bg-primary)]/40'
                  }`}
                >
                  {/* Posición + Avatar + Nombre/Código */}
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Medalla o número de posición */}
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center text-sm font-bold">
                      {item.position === 1 ? (
                        <span role="img" aria-label="Primer lugar" className="text-xl">
                          🥇
                        </span>
                      ) : item.position === 2 ? (
                        <span role="img" aria-label="Segundo lugar" className="text-xl">
                          🥈
                        </span>
                      ) : item.position === 3 ? (
                        <span role="img" aria-label="Tercer lugar" className="text-xl">
                          🥉
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[var(--text-muted)]">
                          #{item.position}
                        </span>
                      )}
                    </div>

                    {/* Avatar */}
                    <div className="flex size-7 shrink-0 sm:size-9 items-center justify-center rounded-full bg-gold/15 text-xs font-bold text-gold ring-1 ring-gold/25">
                      {getInitials(item.displayName)}
                    </div>

                    {/* Nombre y Código */}
                    <div className="min-w-0">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <p className="max-w-full font-semibold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                          {item.displayName}
                        </p>
                        {isMe && (
                          <span className="rounded-full bg-gold/20 px-1.5 py-0.2 text-[9px] font-bold text-gold">
                            Tú
                          </span>
                        )}
                      </div>
                      {item.memberCode && (
                        <span className="font-mono text-[11px] font-bold text-[var(--gold-text)]">
                          {item.memberCode}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Puntos alineados a la derecha */}
                  <div className="text-right shrink-0 whitespace-nowrap">
                    <span className="text-sm sm:text-base font-extrabold tabular-nums text-gold">
                      {item.points.toLocaleString('es-CO')}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)] ml-1">
                      pts
                    </span>
                  </div>
                </div>
              )
            })}

            {/* Fila fija al final si estoy fuera del top 20 */}
            {showMeOutsideTop20 && me && (
              <>
                <div className="flex items-center justify-center py-1 text-sm font-bold tracking-widest text-[var(--text-muted)] bg-[var(--bg-tertiary)]/30">
                  …
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 border-l-4 border-l-[var(--gold-text)] bg-gold/15">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center text-xs font-bold text-gold">
                      #{me.position}
                    </div>

                    <div className="flex size-7 shrink-0 sm:size-9 items-center justify-center rounded-full bg-gold text-on-accent text-xs font-bold shadow-xs">
                      <UserIcon size={16} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <p className="min-w-0 font-bold text-xs sm:text-sm text-[var(--text-primary)] truncate">
                          {myDisplayName}
                        </p>
                        <span className="rounded-full bg-gold/20 px-1.5 py-0.2 text-[9px] font-bold text-gold">
                          Tú
                        </span>
                      </div>
                      {myMemberCode && (
                        <span className="font-mono text-[11px] font-bold text-[var(--gold-text)]">
                          {myMemberCode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0 whitespace-nowrap">
                    <span className="text-sm sm:text-base font-extrabold tabular-nums text-gold">
                      {me.points.toLocaleString('es-CO')}
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)] ml-1">
                      pts
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

