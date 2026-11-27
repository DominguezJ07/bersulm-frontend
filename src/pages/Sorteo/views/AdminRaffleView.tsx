import { useState, useMemo } from 'react'
import { Helmet } from 'react-helmet-async'
import { Gift, Plus, AlertTriangle } from 'lucide-react'
import { useAdminRaffles } from '../hooks/useAdminRaffles'
import { useRoster } from '../hooks/useRoster'
import { RaffleSidebar } from '../components/admin/RaffleSidebar'
import { CompactTimer } from '../components/admin/CompactTimer'
import { CreateRaffleDialog } from '../components/admin/CreateRaffleDialog'
import { EditRaffleDialog } from '../components/admin/EditRaffleDialog'
import { RosterPanel } from '../components/admin/RosterPanel'
import { RaffleWheel } from '../components/admin/RaffleWheel'
import { SpinResult } from '../components/admin/SpinResult'
import { WinnerModal } from '../components'
import type { AdminRaffle } from '@/types'

export function AdminRaffleView() {
  const {
    raffles,
    selectedRaffle,
    selectedId,
    selectRaffle,
    filter,
    setFilter,
    secondsLeft,
    isLoading,
    createRaffle,
    isCreating,
    updateRaffle,
    isUpdating,
    extendRaffle,
    cancelRaffle,
    removeRaffle,
    spinRaffle,
    refreshRaffles,
  } = useAdminRaffles()

  const { activeNames, activeCount } = useRoster()

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingRaffle, setEditingRaffle] = useState<AdminRaffle | null>(null)

  // Spin animation state
  const [spinning, setSpinning] = useState(false)
  const [targetIndex, setTargetIndex] = useState<number | null>(null)
  const [spinNames, setSpinNames] = useState<string[] | null>(null)
  const [winnerModalData, setWinnerModalData] = useState<{
    name: string
    prizeName: string
  } | null>(null)
  const [showWinnerModal, setShowWinnerModal] = useState(false)
  const [justCompletedWinner, setJustCompletedWinner] = useState<{
    name: string
    prizeName: string
    spunAt: string
    isTest: boolean
  } | null>(null)

  // Phase and locks
  const isCompleted = selectedRaffle?.status === 'completed'
  const isCompletedOrJustCompleted = isCompleted || Boolean(justCompletedWinner)

  // Wheel lock: locked while in countdown
  const wheelLocked = Boolean(
    (selectedRaffle?.phase === 'scheduled' || selectedRaffle?.status === 'active') &&
      secondsLeft > 0 &&
      !isCompletedOrJustCompleted
  )

  const canSpin = Boolean(
    (selectedRaffle?.phase === 'ready' ||
      (selectedRaffle?.status === 'active' && secondsLeft <= 0)) &&
      activeCount > 0 &&
      !selectedRaffle?.winner &&
      !isCompletedOrJustCompleted &&
      selectedRaffle?.status === 'active'
  )

  // Names for the wheel: activeNames for active/ready raffles; poolSnapshot for completed raffles
  const wheelNames = useMemo<string[]>(() => {
    if (spinNames) return spinNames
    if (isCompleted && selectedRaffle?.draw?.poolSnapshot?.length) {
      return selectedRaffle.draw.poolSnapshot.map((p) => p.name)
    }
    return activeNames
  }, [spinNames, isCompleted, selectedRaffle?.draw?.poolSnapshot, activeNames])

  const initialWinnerIndex = isCompleted
    ? selectedRaffle?.draw?.winnerIndex ?? null
    : null

  const handleStartSpin = async () => {
    if (!selectedRaffle || !canSpin || spinning) return

    setSpinning(true)
    try {
      const res = await spinRaffle(selectedRaffle._id)
      const pool = res.pool || []
      const poolNames = pool.map((p) => p.name)

      setSpinNames(poolNames.length > 0 ? poolNames : activeNames)
      setTargetIndex(res.winnerIndex)

      const winnerFullName =
        res.raffle?.winner?.name ||
        pool[res.winnerIndex]?.name ||
        poolNames[res.winnerIndex] ||
        'Ganador'

      setWinnerModalData({
        name: winnerFullName,
        prizeName: res.raffle?.prize?.name || selectedRaffle.prize.name,
      })
    } catch {
      setSpinning(false)
      setTargetIndex(null)
    }
  }

  const handleSpinEnd = async () => {
    setSpinning(false)
    if (winnerModalData) {
      setShowWinnerModal(true)
      setJustCompletedWinner({
        name: winnerModalData.name,
        prizeName: winnerModalData.prizeName,
        spunAt: new Date().toISOString(),
        isTest: Boolean(selectedRaffle?.isTest),
      })
    }
    await refreshRaffles()
  }

  return (
    <main className="bg-[var(--bg-primary)] px-6 pt-8 pb-24 text-[var(--text-primary)] sm:px-8 lg:px-10">
      <Helmet>
        <title>Administración de Sorteos | BERSULM</title>
        <meta
          name="description"
          content="Panel administrativo de sorteos mensuales de BERSULM."
        />
      </Helmet>

      {/* Encabezado */}
      <header className="mb-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">
          Administración
        </p>
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Sorteos
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          Crea sorteos, administra la lista única de participantes y gira la ruleta cuando termine el tiempo.
        </p>
      </header>

      {/* Layout de 2 columnas en lg */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
        {/* Izquierda: Sidebar */}
        <RaffleSidebar
          raffles={raffles}
          selectedId={selectedId}
          onSelect={(id) => {
            setSpinNames(null)
            setTargetIndex(null)
            setJustCompletedWinner(null)
            selectRaffle(id)
          }}
          onOpenCreate={() => setIsCreateOpen(true)}
          filter={filter}
          onFilterChange={setFilter}
          isLoading={isLoading}
        />

        {/* Derecha: Stage container (Detalle + Ruleta a la izquierda, RosterPanel SIEMPRE a la derecha) */}
        <div id="raffle-stage" className="grid gap-6 xl:grid-cols-[1fr_360px]">
          {/* Columna izquierda: Detalle del sorteo actual o estado vacío */}
          <div className="space-y-6">
            {raffles.length === 0 ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center">
                <Gift size={48} className="text-gold/40" />
                <h3 className="mt-4 text-xl font-bold text-[var(--text-primary)]">
                  No hay sorteos registrados
                </h3>
                <p className="mt-1 max-w-sm text-sm text-[var(--text-muted)]">
                  Crea un sorteo mensual o de prueba para comenzar. Los participantes del panel derecho participarán en todos los sorteos.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-on-accent shadow-lg shadow-gold/30 transition hover:brightness-110"
                >
                  <Plus size={16} />
                  Crear tu primer sorteo
                </button>
              </div>
            ) : selectedRaffle ? (
              <>
                {/* Temporizador compacto */}
                <CompactTimer
                  raffle={selectedRaffle}
                  secondsLeft={secondsLeft}
                  onExtend={async (minutes) => {
                    await extendRaffle({ id: selectedRaffle._id, minutes })
                  }}
                  onEdit={() => setEditingRaffle(selectedRaffle)}
                  onCancel={async (reason) => {
                    await cancelRaffle({ id: selectedRaffle._id, reason })
                  }}
                  onDelete={async () => {
                    await removeRaffle(selectedRaffle._id)
                  }}
                />

                {/* Tarjeta del premio */}
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 transition-all">
                  <div className="flex items-start gap-4">
                    {selectedRaffle.prize?.images &&
                    selectedRaffle.prize.images.length > 0 ? (
                      <img
                        src={selectedRaffle.prize.images[0]}
                        alt={selectedRaffle.prize.name}
                        className="h-20 w-20 shrink-0 rounded-xl border border-gold/20 object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-gold/20 bg-gold/10 text-gold">
                        <Gift size={30} />
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                        Premio del sorteo
                      </span>
                      <h3 className="text-xl font-bold text-[var(--text-primary)]">
                        {selectedRaffle.prize?.name}
                      </h3>
                      {selectedRaffle.prize?.description && (
                        <p className="text-sm text-[var(--text-secondary)]">
                          {selectedRaffle.prize.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Aviso si phase === ready y activeCount === 0 */}
                {(selectedRaffle.phase === 'ready' || secondsLeft <= 0) &&
                  activeCount === 0 &&
                  selectedRaffle.status === 'active' && (
                    <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 text-center">
                      <AlertTriangle size={32} className="mx-auto text-amber-400 mb-2" />
                      <h4 className="text-base font-bold text-[var(--text-primary)]">
                        Agrega o activa al menos un participante para girar
                      </h4>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Esta lista se usa en todos los sorteos. Agrega participantes o reactiva a quienes estén pausados en el panel derecho.
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const input = window.prompt(
                              '¿Cuántos minutos deseas extender el sorteo? (ej: 60 para 1 hora, 1440 para 1 día)',
                              '60'
                            )
                            if (!input) return
                            const mins = parseInt(input, 10)
                            if (mins > 0) {
                              extendRaffle({ id: selectedRaffle._id, minutes: mins })
                            }
                          }}
                          className="rounded-full bg-gold px-4 py-2 text-xs font-bold text-on-accent transition hover:brightness-110"
                        >
                          Extender tiempo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            cancelRaffle({
                              id: selectedRaffle._id,
                              reason: 'Sin participantes activos al finalizar el tiempo',
                            })
                          }
                          className="rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/20"
                        >
                          Cancelar sorteo
                        </button>
                      </div>
                    </div>
                  )}

                {/* Ruleta o SpinResult */}
                <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8 shadow-xl">
                  {isCompletedOrJustCompleted ? (
                    <div className="w-full space-y-6">
                      <SpinResult
                        winnerName={
                          selectedRaffle.winner?.name ||
                          justCompletedWinner?.name ||
                          'Ganador'
                        }
                        prizeName={
                          selectedRaffle.prize?.name ||
                          justCompletedWinner?.prizeName ||
                          ''
                        }
                        spunAt={
                          selectedRaffle.draw?.spunAt ||
                          justCompletedWinner?.spunAt
                        }
                        isTest={
                          selectedRaffle.isTest ??
                          justCompletedWinner?.isTest
                        }
                      />
                      <RaffleWheel
                        names={wheelNames}
                        locked={false}
                        secondsLeft={0}
                        canSpin={false}
                        spinning={false}
                        targetIndex={targetIndex ?? initialWinnerIndex}
                        onSpin={() => {}}
                        onSpinEnd={() => {}}
                      />
                    </div>
                  ) : (
                    <RaffleWheel
                      names={wheelNames}
                      locked={wheelLocked}
                      secondsLeft={secondsLeft}
                      canSpin={canSpin}
                      spinning={spinning}
                      targetIndex={targetIndex}
                      onSpin={handleStartSpin}
                      onSpinEnd={handleSpinEnd}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-muted)]">
                Selecciona un sorteo de la lista lateral para ver sus detalles.
              </div>
            )}
          </div>

          {/* Columna derecha: RosterPanel SIEMPRE visible */}
          <div>
            <RosterPanel />
          </div>
        </div>
      </div>

      {/* Diálogos */}
      <CreateRaffleDialog
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={async (formData) => {
          await createRaffle(formData)
        }}
        isSubmitting={isCreating}
      />

      <EditRaffleDialog
        isOpen={Boolean(editingRaffle)}
        raffle={editingRaffle}
        onClose={() => setEditingRaffle(null)}
        onSubmit={async (id, formData) => {
          await updateRaffle({ id, formData })
        }}
        isSubmitting={isUpdating}
      />

      {/* Modal de celebración del ganador */}
      <WinnerModal
        isOpen={showWinnerModal}
        winnerName={winnerModalData?.name ?? null}
        prizeName={winnerModalData?.prizeName ?? null}
        onClose={() => setShowWinnerModal(false)}
      />
    </main>
  )
}
