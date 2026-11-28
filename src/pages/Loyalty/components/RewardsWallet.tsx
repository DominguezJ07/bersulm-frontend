import { Gift, Ticket } from 'lucide-react'

interface RewardItem {
  rewardId: string
  rewardName: string
  claimedAt: string
  usedAt: string | null
}

interface RewardsWalletProps {
  rewards: RewardItem[]
  isUsing: boolean
  onUse: (rewardId: string, rewardName: string) => void
}

export function RewardsWallet({ rewards, isUsing, onUse }: RewardsWalletProps) {
  const disponibles = rewards
    .filter((r) => !r.usedAt)
    .sort((a, b) => new Date(b.claimedAt).getTime() - new Date(a.claimedAt).getTime())

  const usados = rewards
    .filter((r) => Boolean(r.usedAt))
    .sort((a, b) => new Date(b.claimedAt).getTime() - new Date(a.claimedAt).getTime())

  if (rewards.length === 0) {
    return (
      <section className="mt-16">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
            Mis premios
          </h2>
          <span className="rounded-full bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
            0 disponibles
          </span>
        </div>
        <div className="mt-6 rounded-3xl border border-dashed border-[var(--border-color)] p-10 text-center">
          <Ticket size={32} className="mx-auto text-gold/70" />
          <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
            Aún no tienes premios
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Completa tu tarjeta para ganar el primero.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-16">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
          Mis premios
        </h2>
        <span className="rounded-full bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
          {disponibles.length} disponibles
        </span>
      </div>

      {/* Grid de disponibles */}
      {disponibles.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {disponibles.map((reward) => (
            <article
              key={reward.rewardId}
              className="relative flex overflow-hidden rounded-2xl border border-gold/30 bg-[var(--bg-secondary)]"
            >
              {/* Lado izquierdo */}
              <div className="flex w-20 shrink-0 items-center justify-center bg-gold text-on-accent">
                <Gift size={26} />
              </div>

              {/* Muescas del cupón */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 left-[72px] h-4 w-4 rounded-full bg-[var(--bg-primary)]"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-2 left-[72px] h-4 w-4 rounded-full bg-[var(--bg-primary)]"
              />

              {/* Línea punteada vertical */}
              <span
                aria-hidden
                className="pointer-events-none absolute bottom-3 left-20 top-3 border-l-2 border-dashed border-[var(--border-color)]"
              />

              {/* Derecha */}
              <div className="flex flex-1 items-center justify-between min-w-0 gap-2 p-3 sm:gap-3 sm:p-4 sm:pl-6">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text-primary)]">
                    {reward.rewardName}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Ganado el{' '}
                    {new Date(reward.claimedAt).toLocaleDateString('es-CO', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUse(reward.rewardId, reward.rewardName)}
                  disabled={isUsing}
                  className="shrink-0 rounded-full bg-gold px-4 py-2 text-xs font-bold text-on-accent transition hover:brightness-110 disabled:opacity-60"
                >
                  {isUsing ? 'Usando...' : 'Usar premio'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Lista colapsable de usados */}
      {usados.length > 0 && (
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-semibold text-[var(--text-secondary)]">
            Premios usados ({usados.length})
          </summary>
          <div className="mt-3 space-y-2">
            {usados.map((reward) => (
              <div
                key={reward.rewardId}
                className="flex items-center justify-between rounded-xl px-4 py-3 opacity-60"
              >
                <span className="line-through text-sm font-medium text-[var(--text-muted)] truncate mr-2">
                  {reward.rewardName}
                </span>
                <span className="shrink-0 rounded-full bg-[var(--border-color)] px-2.5 py-0.5 text-xs text-[var(--text-muted)]">
                  Usado el{' '}
                  {reward.usedAt
                    ? new Date(reward.usedAt).toLocaleDateString('es-CO', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : ''}
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  )
}
