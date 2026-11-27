import { useState, useEffect, useRef, useMemo } from 'react'
import { Sparkles, Lock, Users } from 'lucide-react'
import { useRoster } from '../../hooks/useRoster'

interface RaffleWheelProps {
  names: string[]
  locked: boolean
  secondsLeft: number
  canSpin: boolean
  spinning: boolean
  targetIndex: number | null
  onSpin: () => void
  onSpinEnd: () => void
}

function formatLockTime(seconds: number): string {
  if (seconds <= 0) return '00:00'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  }
}

export function RaffleWheel({
  names,
  locked,
  secondsLeft,
  canSpin,
  spinning,
  targetIndex,
  onSpin,
  onSpinEnd,
}: RaffleWheelProps) {
  const [rotation, setRotation] = useState<number>(0)
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(false)
  const currentRotationRef = useRef<number>(0)
  const hasSpunRef = useRef<boolean>(false)

  const { participants } = useRoster()
  const activeParticipants = useMemo(() => {
    return participants.filter((p) => p.isActive !== false)
  }, [participants])

  // Si dos o más nombres activos son iguales, la etiqueta de esos segmentos agrega " · BS012"
  const getSegmentLabel = (index: number, rawName: string): string => {
    if (!rawName) return ''
    const normalized = rawName.trim().toLowerCase()
    const duplicateCount = names.filter(
      (n) => n.trim().toLowerCase() === normalized
    ).length

    if (duplicateCount > 1) {
      if (rawName.includes(' · BS') || rawName.includes(' · ')) {
        return rawName
      }
      const fromIndex = activeParticipants[index]
      if (
        fromIndex &&
        fromIndex.name.trim().toLowerCase() === normalized &&
        fromIndex.memberCode
      ) {
        return `${rawName} · ${fromIndex.memberCode}`
      }
      const matched = activeParticipants.find(
        (p, idx) =>
          idx === index ||
          (p.name.trim().toLowerCase() === normalized && p.memberCode)
      )
      if (matched?.memberCode) {
        return `${rawName} · ${matched.memberCode}`
      }
    }
    return rawName
  }

  const N = names.length

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener?.('change', handler)
    return () => mq.removeEventListener?.('change', handler)
  }, [])

  // When targetIndex is set, animate to winner or position statically if not spinning
  useEffect(() => {
    if (targetIndex === null || targetIndex < 0 || N === 0) return

    const segAngle = 360 / N
    const baseLandingAngle = 360 - (targetIndex + 0.5) * segAngle

    if (spinning && !hasSpunRef.current) {
      hasSpunRef.current = true
      const currentRotation = currentRotationRef.current
      const finalRotation =
        currentRotation +
        360 * 6 +
        baseLandingAngle -
        (currentRotation % 360)

      currentRotationRef.current = finalRotation
      setIsTransitioning(true)
      setRotation(finalRotation)
    } else if (!spinning && !isTransitioning) {
      currentRotationRef.current = baseLandingAngle
      setRotation(baseLandingAngle)
    }
  }, [targetIndex, N, spinning, isTransitioning])

  const handleTransitionEnd = () => {
    setIsTransitioning(false)
    hasSpunRef.current = false
    onSpinEnd()
  }

  const colors = [
    'var(--color-gold)',
    'var(--bg-tertiary)',
    'var(--bg-secondary)',
  ]

  // Wheel SVG slices
  const segAngle = N > 0 ? 360 / N : 360

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      {/* Contenedor relativo de la ruleta */}
      <div className="relative flex items-center justify-center w-full max-w-[460px] aspect-square p-4">
        {N === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-4 border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)]/40 p-8 text-center">
            <Users size={48} className="text-gold/40 mb-3" />
            <p className="text-sm font-semibold text-[var(--text-muted)]">
              Agrega participantes para armar la ruleta
            </p>
          </div>
        ) : (
          <>
            {/* Puntero triangular fijo arriba */}
            <div className="absolute top-2 z-20 pointer-events-none drop-shadow-md">
              <svg width="32" height="32" viewBox="0 0 32 32">
                <polygon
                  points="16,28 6,4 26,4"
                  fill="var(--color-gold)"
                  stroke="rgba(0,0,0,0.4)"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Ruleta SVG giratoria */}
            <div
              className="relative w-full h-full rounded-full shadow-2xl overflow-hidden border-4 border-gold/40"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isTransitioning
                  ? `transform ${reducedMotion ? '1s' : '6s'} cubic-bezier(0.17, 0.67, 0.12, 0.99)`
                  : 'none',
              }}
              onTransitionEnd={handleTransitionEnd}
            >
              <svg viewBox="0 0 400 400" className="w-full h-full">
                {N === 1 ? (
                  <>
                    <circle cx="200" cy="200" r="198" fill="var(--color-gold)" />
                    <text
                      x="200"
                      y="205"
                      textAnchor="middle"
                      fill="#000"
                      fontWeight="bold"
                      fontSize="18"
                    >
                      {getSegmentLabel(0, names[0]).slice(0, 18)}
                    </text>
                  </>
                ) : (
                  names.map((name, i) => {
                    const startAngle = i * segAngle
                    const endAngle = (i + 1) * segAngle
                    const p1 = polarToCartesian(200, 200, 198, startAngle)
                    const p2 = polarToCartesian(200, 200, 198, endAngle)
                    const largeArcFlag = segAngle > 180 ? 1 : 0
                    const pathData = `M 200 200 L ${p1.x} ${p1.y} A 198 198 0 ${largeArcFlag} 1 ${p2.x} ${p2.y} Z`
                    const fill = colors[i % colors.length]
                    const midAngle = (i + 0.5) * segAngle
                    const label = getSegmentLabel(i, name)

                    return (
                      <g key={i}>
                        <path
                          d={pathData}
                          fill={fill}
                          stroke="rgba(0,0,0,0.25)"
                          strokeWidth="1"
                        />
                        {N <= 30 && (
                          <g transform={`rotate(${midAngle - 90} 200 200)`}>
                            <text
                              x="370"
                              y="205"
                              textAnchor="end"
                              fill={fill === 'var(--color-gold)' ? '#000' : 'var(--text-primary)'}
                              fontSize={N > 16 ? '10' : N > 10 ? '12' : '14'}
                              fontWeight="bold"
                              className="select-none font-sans"
                            >
                              {label.length > 18 ? `${label.slice(0, 17)}…` : label}
                            </text>
                          </g>
                        )}
                      </g>
                    )
                  })
                )}

                {/* Eje central dorado */}
                <circle
                  cx="200"
                  cy="200"
                  r="24"
                  fill="var(--bg-primary)"
                  stroke="var(--color-gold)"
                  strokeWidth="4"
                />
                <circle cx="200" cy="200" r="8" fill="var(--color-gold)" />
              </svg>
            </div>

            {/* Overlay de bloqueo con candado si locked */}
            {locked && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-full bg-[var(--bg-primary)]/70 backdrop-blur-sm text-center p-6 shadow-2xl">
                <Lock size={36} className="text-amber-400 mb-2" />
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Ruleta bloqueada
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--text-secondary)]">
                  Se desbloquea en{' '}
                  <span className="font-bold text-amber-300 tabular-nums">
                    {formatLockTime(secondsLeft)}
                  </span>
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Botón de girar ruleta y mensaje explicativo */}
      <div className="flex flex-col items-center space-y-2">
        <button
          type="button"
          onClick={onSpin}
          disabled={!canSpin || spinning}
          className="inline-flex items-center gap-2.5 rounded-full bg-gold px-10 py-3.5 text-base font-bold text-on-accent shadow-xl shadow-gold/30 transition-all hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100"
        >
          <Sparkles size={20} className={spinning ? 'animate-spin' : ''} />
          {spinning ? 'Girando ruleta...' : 'Girar ruleta'}
        </button>

        {!canSpin && !spinning && (
          <p className="text-xs text-[var(--text-muted)] text-center">
            {locked
              ? 'Disponible cuando termine el tiempo'
              : N === 0
              ? 'Agrega al menos un participante'
              : 'Este sorteo ya se realizó'}
          </p>
        )}
      </div>
    </div>
  )
}
