import { useState, useEffect } from 'react'
import { Trophy, Award, Lock, LockOpen, CheckCircle2, RotateCw, AlertTriangle, RefreshCw, Calendar, Sparkles } from 'lucide-react'
import { useLeagueSeason } from '../hooks/useLeagueSeason'
import type { LeaguePrize } from '@/types/league'

interface PrizesTabProps {
  season: string
}

function formatLongDate(dateStr?: string): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function getMonthName(seasonStr?: string): string {
  if (!seasonStr) return 'la temporada'
  const [year, month] = seasonStr.split('-').map(Number)
  if (!year || !month) return seasonStr
  const date = new Date(year, month - 1, 1)
  const monthName = date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

export function PrizesTab({ season }: PrizesTabProps) {
  const {
    seasonData,
    isLoading,
    updatePrizes,
    isUpdatingPrizes,
    closeSeason,
    isClosing,
    reopenSeason,
    isReopening,
    recalculateSeason,
    isRecalculating,
  } = useLeagueSeason(season)

  const [prizes, setPrizes] = useState<LeaguePrize[]>([
    { position: 1, title: '', description: '' },
    { position: 2, title: '', description: '' },
    { position: 3, title: '', description: '' },
  ])

  useEffect(() => {
    if (seasonData?.prizes) {
      const p1 = seasonData.prizes.find((p) => p.position === 1) || {
        position: 1,
        title: '',
        description: '',
      }
      const p2 = seasonData.prizes.find((p) => p.position === 2) || {
        position: 2,
        title: '',
        description: '',
      }
      const p3 = seasonData.prizes.find((p) => p.position === 3) || {
        position: 3,
        title: '',
        description: '',
      }
      setPrizes([p1, p2, p3])
    }
  }, [seasonData])

  const handlePrizeChange = (
    pos: number,
    field: 'title' | 'description',
    value: string
  ) => {
    setPrizes((prev) =>
      prev.map((p) => (p.position === pos ? { ...p, [field]: value } : p))
    )
  }

  const handleSavePrizes = async () => {
    await updatePrizes(prizes)
  }

  const handleRecalculate = async () => {
    const ok = window.confirm(
      `¿Deseas recalcular los puntos y el ranking de ${getMonthName(season)}? Esto verificará todas las citas y productos registrados.`
    )
    if (!ok) return
    await recalculateSeason()
  }

  const handleClose = async (force = false) => {
    const monthName = getMonthName(season)
    const warning = force
      ? `ATENCIÓN: La temporada aún no ha finalizado. ¿Estás seguro de FORZAR el cierre de ${monthName}? Se congelarán los ganadores.`
      : `¿Confirmas el cierre de la Liga de ${monthName}? Los ganadores del top 3 quedarán congelados.`;

    const ok = window.confirm(warning)
    if (!ok) return
    await closeSeason(force)
  }

  const handleReopen = () => {
    if (window.confirm(`¿Deseas reabrir la Liga de ${getMonthName(season)}? Se quitarán los ganadores de este cierre.`)) {
      reopenSeason()
    }
  }

  const isClosed = seasonData?.status === 'closed'
  const isMonthEnded = seasonData?.endsAt
    ? new Date(seasonData.endsAt).getTime() < Date.now()
    : false

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-3xl bg-[var(--bg-secondary)]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-3xl bg-[var(--bg-secondary)]" />
          ))}
        </div>
      </div>
    )
  }

  const podiumInfo = [
    { pos: 1, medal: '🥇', label: '1.er Lugar', border: 'border-gold/50', bg: 'bg-gold/10' },
    { pos: 2, medal: '🥈', label: '2.° Lugar', border: 'border-zinc-400/40', bg: 'bg-zinc-500/10' },
    { pos: 3, medal: '🥉', label: '3.er Lugar', border: 'border-amber-700/40', bg: 'bg-amber-700/10' },
  ]

  return (
    <div className="space-y-8">
      {/* Estado de la temporada y acciones de cierre */}
      <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                  isClosed
                    ? 'bg-zinc-800 text-zinc-300 border border-zinc-700'
                    : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {isClosed ? 'Temporada Cerrada' : 'Temporada Abierta'}
              </span>
              <span className="text-sm font-bold text-[var(--text-primary)]">
                {getMonthName(season)}
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 pt-1">
              <Calendar size={14} className="text-gold" />
              <span>
                {isClosed
                  ? 'Esta temporada está cerrada y sus ganadores han sido definidos.'
                  : `Cierre programado: ${formatLongDate(seasonData?.endsAt)}`}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRecalculate}
              disabled={isRecalculating}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-gold active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isRecalculating ? 'animate-spin' : ''} />
              <span>Recalcular ranking</span>
            </button>

            {isClosed && (
              <button
                type="button"
                onClick={handleReopen}
                disabled={isReopening}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-50"
              >
                <LockOpen size={14} aria-hidden="true" />
                Reabrir liga
              </button>
            )}

            {!isClosed && isMonthEnded && (
              <button
                type="button"
                onClick={() => handleClose(false)}
                disabled={isClosing}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 active:scale-95 disabled:opacity-50"
              >
                <Lock size={14} />
                <span>Cerrar liga de {getMonthName(season)}</span>
              </button>
            )}

            {!isClosed && !isMonthEnded && (
              <button
                type="button"
                onClick={() => handleClose(true)}
                disabled={isClosing}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition active:scale-95"
                title="Cerrar anticipadamente (desarrollo o prueba)"
              >
                <AlertTriangle size={14} />
                <span>Forzar cierre</span>
              </button>
            )}
          </div>
        </div>

        {/* Ganadores congelados si la temporada está cerrada */}
        {isClosed && seasonData?.winners && seasonData.winners.length > 0 && (
          <div className="border-t border-[var(--border-color)] pt-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] flex items-center gap-1.5">
              <Trophy size={14} />
              <span>Ganadores Oficiales Congelados</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {seasonData.winners.slice(0, 3).map((w) => {
                const medal = w.position === 1 ? '🥇' : w.position === 2 ? '🥈' : '🥉'
                return (
                  <div
                    key={w.position}
                    className="flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-3.5"
                  >
                    <span className="text-2xl">{medal}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[var(--text-primary)] truncate">
                        {w.displayName}
                      </p>
                      <p className="text-xs text-gold font-extrabold">
                        {w.points.toLocaleString('es-CO')} pts
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Editor de premios */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Award size={18} className="text-gold" />
              <span>Premios del podio</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Define los premios que verán los clientes en la página de la Liga para el 1.°, 2.° y 3.er puesto.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSavePrizes}
            disabled={isUpdatingPrizes}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 active:scale-95 disabled:opacity-50 self-start sm:self-auto"
          >
            {isUpdatingPrizes ? (
              <RotateCw size={14} className="animate-spin" />
            ) : (
              <CheckCircle2 size={14} />
            )}
            <span>Guardar premios</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {podiumInfo.map(({ pos, medal, label, border, bg }) => {
            const currentPrize = prizes.find((p) => p.position === pos) || {
              position: pos,
              title: '',
              description: '',
            }

            return (
              <div
                key={pos}
                className={`flex flex-col justify-between rounded-3xl border ${border} bg-[var(--bg-secondary)] p-5 shadow-sm space-y-4`}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{medal}</span>
                    <span className="font-extrabold text-sm text-[var(--text-primary)]">
                      {label}
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1">
                      Título del premio *
                    </label>
                    <input
                      type="text"
                      value={currentPrize.title}
                      onChange={(e) =>
                        handlePrizeChange(pos, 'title', e.target.value)
                      }
                      placeholder={
                        pos === 1
                          ? 'Corte gratis + Kit de productos'
                          : pos === 2
                          ? '50% en tu próximo corte'
                          : 'Cera para cabello de regalo'
                      }
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1">
                      Descripción o condiciones
                    </label>
                    <textarea
                      rows={3}
                      value={currentPrize.description}
                      onChange={(e) =>
                        handlePrizeChange(pos, 'description', e.target.value)
                      }
                      placeholder="Válido durante el siguiente mes en la barbería..."
                      className="w-full resize-none rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/50 p-2.5 text-[11px] text-[var(--text-muted)]">
                  Se mostrará en la tarjeta de podio #{pos}.
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

