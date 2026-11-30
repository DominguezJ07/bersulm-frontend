import { Helmet } from 'react-helmet-async'
import { RotateCw, AlertTriangle } from 'lucide-react'
import { getApiErrorMessage } from '@/lib/apiError'
import { useLeague } from './hooks/useLeague'
import { useServices } from '@/hooks/useServices'
import { LeagueHero } from './components/LeagueHero'
import { PrizePodium } from './components/PrizePodium'
import { RankingList } from './components/RankingList'
import { HowToEarn } from './components/HowToEarn'
import { ProductGrid } from './components/ProductGrid'
import { MyPointsHistory } from './components/MyPointsHistory'
import { LastWinners } from './components/LastWinners'

export default function LeaguePage() {
  const {
    isAuthenticated,
    user,
    current,
    isLoadingCurrent,
    isErrorCurrent,
    errorCurrent,
    entriesData,
    isLoadingEntries,
    errorEntries,
    refetchEntries,
    entriesPage,
    setEntriesPage,
    products,
    isLoadingProducts,
    errorProducts,
    refetchProducts,
    lastSeason,
    isLoadingLastSeason,
    errorLastSeason,
    refetchLastSeason,
    refetchCurrent,
  } = useLeague()

  const { data: services = [], isLoading: isLoadingServices } = useServices()

  const currentUnavailable = isErrorCurrent && !current
  const currentError = (
    <section className="mobile-card mx-auto max-w-md space-y-4 rounded-3xl max-sm:space-y-3 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
        <AlertTriangle size={24} aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-[var(--text-primary)]">
        No se pudo cargar la temporada
      </h1>
      <p role="alert" className="text-sm text-[var(--text-secondary)]">
        {getApiErrorMessage(errorCurrent, 'Ocurrió un problema de conexión al obtener los datos de la temporada.')}
      </p>
      <button
        type="button"
        onClick={() => void refetchCurrent()}
        className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-on-accent transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <RotateCw size={16} aria-hidden="true" />
        Reintentar
      </button>
    </section>
  )

  return (
    <>
      <Helmet>
        <title>Liga | BERSULM</title>
        <meta
          name="description"
          content="Compite en la Liga Bersulm cada mes y gana premios exclusivos con tus cortes y productos."
        />
      </Helmet>

      <main className="min-h-dvh bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="mx-auto max-w-[var(--container-max)] px-[var(--page-px)] py-6 max-sm:py-5 sm:py-10 space-y-10 max-sm:space-y-5 sm:space-y-14">
          {/* 1. Hero con cuenta regresiva y tarjeta de puntos */}
          {currentUnavailable ? currentError : (
            <LeagueHero
              current={current}
              isAuthenticated={isAuthenticated}
              isLoading={isLoadingCurrent}
            />
          )}

          {/* 2. Podio de premios del mes */}
          <PrizePodium prizes={current?.prizes} />

          {/* 3. Tabla de clasificación */}
          {!currentUnavailable && (
            <RankingList
              top={current?.top}
              me={current?.me}
              currentUserId={user?._id}
              myMemberCode={user?.memberCode}
              myDisplayName={user?.name}
              isLoading={isLoadingCurrent}
            />
          )}

          {/* 4. Cómo sumar puntos */}
          <HowToEarn services={services} isLoading={isLoadingServices} />

          {/* 5. Catálogo de productos para sumar puntos */}
          <ProductGrid
            products={products}
            isLoading={isLoadingProducts}
            error={errorProducts}
            onRetry={refetchProducts}
          />

          {/* 6. Historial de puntos (solo usuarios autenticados) */}
          {isAuthenticated && (
            <MyPointsHistory
              entriesData={entriesData}
              isLoading={isLoadingEntries}
              error={errorEntries}
              onRetry={refetchEntries}
              page={entriesPage}
              onPageChange={setEntriesPage}
            />
          )}

          {/* 7. Ganadores de la temporada anterior */}
          <LastWinners
            lastSeason={lastSeason}
            isLoading={isLoadingLastSeason}
            error={errorLastSeason}
            onRetry={refetchLastSeason}
          />
        </div>
      </main>
    </>
  )
}

