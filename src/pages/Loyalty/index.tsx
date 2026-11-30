import { getApiErrorMessage } from '@/lib/apiError'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Award } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useLoyaltyCard, useUseReward } from '@/hooks/useLoyalty'
import { Card } from '@/components/ui'
import { ROUTES } from '@/constants/routes'
import { useLoyaltyAdmin } from './hooks/useLoyaltyAdmin'
import {
  AdminLoyaltyPanel,
  HowLoyaltyWorks,
  LoyaltyMemberCard,
  LoyaltyProgressPanel,
  RewardsWallet,
} from './components'

function AdminView() {
  const { token } = useAuth()
  const adminState = useLoyaltyAdmin()

  if (!token) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 pb-24 pt-8 sm:px-8 lg:px-10">
        <Card className="p-8 text-center">
          <p className="text-lg text-[var(--text-secondary)]">
            Inicia sesión para ver tu tarjeta de fidelidad
          </p>
        </Card>
      </main>
    )
  }

  return (
    <AdminLoyaltyPanel
      searchQuery={adminState.searchQuery}
      searchResults={adminState.searchResults}
      isSearching={adminState.isSearching}
      selectedUser={adminState.selectedUser}
      userCard={adminState.userCard}
      userCardLoading={adminState.userCardLoading}
      isAddingVisit={adminState.isAddingVisit}
      searchInputRef={adminState.searchInputRef}
      onSearchChange={adminState.handleSearchChange}
      onSearchFocus={adminState.handleSearchFocus}
      onClearSearch={adminState.handleClearSearch}
      onSelectUser={adminState.handleSelectUser}
      onDeselectUser={adminState.handleDeselectUser}
      onAddVisit={adminState.handleAddVisit}
    />
  )
}

export default function Loyalty() {
  const { user: authUser, token } = useAuth()
  const navigate = useNavigate()
  const isAdmin = Boolean(authUser?.role === 'admin' || (authUser as { isAdmin?: boolean })?.isAdmin)

  const { data: card, isLoading } = useLoyaltyCard()
  const { mutateAsync: useReward, isPending: isUsingReward } = useUseReward()

  const visitsCompleted = card?.visits ?? 0
  const isRewardPending = card?.status === 'reward_pending'

  const handleUseReward = async (rewardId: string, rewardName: string) => {
    const confirmed = window.confirm(`¿Usar el premio "${rewardName}"?`)
    if (!confirmed) return
    try {
      await useReward(rewardId)
      toast.success(`¡Premio "${rewardName}" usado con éxito!`)
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'No se pudo usar el premio. Intenta de nuevo.'))
    }
  }

  if (isAdmin) return <AdminView />

  if (!token) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 pb-24 pt-8 sm:px-8 lg:px-10">
        <Card className="p-8 text-center">
          <p className="text-lg text-[var(--text-secondary)]">
            Inicia sesión para ver tu tarjeta de fidelidad
          </p>
        </Card>
      </main>
    )
  }

  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 pb-24 pt-8 sm:px-8 lg:px-10">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-t-gold border-[var(--border-color)]" />
      </main>
    )
  }

  const displayName = authUser?.name || 'Miembro BERSULM'

  return (
    <main className="bg-[var(--bg-primary)] px-6 pb-16 pt-8 max-sm:pt-5 text-[var(--text-primary)] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 max-sm:mb-5 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gold-text)]">
            Programa de fidelidad
          </p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
            Tu tarjeta BERSULM
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
            Cada visita cuenta. Cada 5, un premio.
          </p>
        </header>

        {card && (
          <>
            <section className="mt-8 grid gap-6 max-sm:mt-5 max-sm:gap-3 lg:grid-cols-[minmax(0,440px)_1fr] lg:items-stretch">
              <div className="flex flex-col items-center lg:items-start">
                <LoyaltyMemberCard
                  name={displayName}
                  visits={Math.min(visitsCompleted, 5)}
                  totalVisits={card.totalVisits ?? 0}
                  cycle={card.currentCycle ?? 1}
                  rewardsCount={card.claimedRewards?.length ?? 0}
                  rewardReady={isRewardPending}
                />
              </div>
              <LoyaltyProgressPanel
                visits={Math.min(visitsCompleted, 5)}
                isRewardPending={isRewardPending}
                onBook={() => navigate(ROUTES.RESERVAS)}
                onPlay={() => navigate(ROUTES.LOYALTY_MINIGAME)}
              />
            </section>

            <RewardsWallet
              rewards={card.claimedRewards ?? []}
              isUsing={isUsingReward}
              onUse={handleUseReward}
            />
          </>
        )}

        {!card && (
          <div className="mobile-card mx-auto mt-8 max-sm:mt-5 max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-10 text-center">
            <Award size={40} className="mx-auto text-gold" />
            <h2 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">
              Tu tarjeta te está esperando
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Reserva tu primera cita y empieza a sumar visitas.
            </p>
            <button
              type="button"
              onClick={() => navigate(ROUTES.RESERVAS)}
              className="mobile-primary-action mt-6 max-sm:mt-3 rounded-full bg-gold px-6 py-3 text-sm font-bold text-on-accent transition hover:brightness-110 active:scale-[0.98]"
            >
              Reservar ahora
            </button>
          </div>
        )}

        <HowLoyaltyWorks />
      </div>
    </main>
  )
}
