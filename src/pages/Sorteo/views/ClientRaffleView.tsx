import { useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { useClientRaffle } from '../hooks/useClientRaffle'
import {
  SorteoCountdown,
  LatestWinnerCard,
  RaffleHistoryList,
} from '../components'

const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000

export function ClientRaffleView() {
  const {
    next,
    timeLeft,
    secondsLeft,
    history,
    latestResult,
    celebration,
    isLoading,
  } = useClientRaffle()

  const isWithin48h = useMemo(() => {
    if (!latestResult?.spunAt) return false
    const spunTime = new Date(latestResult.spunAt).getTime()
    if (isNaN(spunTime)) return false
    return Date.now() - spunTime <= FORTY_EIGHT_HOURS_MS
  }, [latestResult?.spunAt])

  const winner = celebration
    ? { ...(latestResult?.raffleId === celebration.raffleId ? latestResult : undefined), ...celebration }
    : latestResult
  const showWinnerFirst = Boolean(celebration) || isWithin48h
  const winnerCard = winner && (
    <LatestWinnerCard
      key={winner.raffleId}
      prizeName={winner.prizeName}
      winnerDisplayName={winner.winnerDisplayName}
      spunAt={winner.spunAt}
      prizeImage={winner.prizeImage}
    />
  )

  const isReady = Boolean(next?.source === 'raffle' && secondsLeft <= 0)

  return (
    <main className="bg-[var(--bg-primary)] px-6 pt-8 pb-24 max-sm:pt-5 text-[var(--text-primary)] sm:px-8 lg:px-10">
      <Helmet>
        <title>Sorteo | BERSULM</title>
        <meta
          name="description"
          content="Cada mes sorteamos un premio entre nuestros clientes. Descubre el próximo sorteo de BERSULM."
        />
      </Helmet>

      <header className="mb-8 space-y-3 max-sm:mb-5">
        <p className="text-sm uppercase tracking-[0.35em] text-gold">
          Sorteo mensual
        </p>
        <h1 className="text-3xl font-semibold sm:text-4xl">
          El sorteo del mes
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          Cada mes sorteamos un premio entre nuestros clientes.
        </p>
      </header>

      <div className="space-y-8 max-sm:space-y-5">
        {showWinnerFirst && winnerCard}

        {/* (2) SorteoCountdown */}
        {isLoading && !next ? (
          <div className="h-56 animate-pulse rounded-3xl bg-[var(--bg-secondary)]" />
        ) : next ? (
          <SorteoCountdown
            timeLeft={timeLeft}
            raffleDate={next.raffleDate}
            prizeName={next.prizeName}
            prizeDescription={next.prizeDescription}
            prizeImage={next.prizeImage}
            source={next.source}
            isReady={isReady}
          />
        ) : null}

        {!showWinnerFirst && winnerCard}

        {/* (4) RaffleHistoryList */}
        <RaffleHistoryList history={history} isLoading={isLoading} />
      </div>

    </main>
  )
}
