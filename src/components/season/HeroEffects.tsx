import { useMemo, useRef, useState, useEffect, type CSSProperties } from 'react'
import { useSeasonEffects } from './useSeasonEffects'

function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000
  return x - Math.floor(x)
}

interface ParticleConfig {
  id: number
  left: number
  top: number
  sizeScale: number
  duration: number
  delay: number
  drift: number
  rotation: number
  colorIndex: number
}

const CONFETTI_COLORS = ['#facc15', '#e5c07b', '#ffffff'] as const
const TRICOLOR_COLORS = ['#fcd116', '#003893', '#ce1126'] as const

export function HeroEffects() {
  const { decor, enabled, reducedMotion } = useSeasonEffects()
  const containerRef = useRef<HTMLDivElement>(null)

  const [isIntersecting, setIsIntersecting] = useState(true)
  const [isDocVisible, setIsDocVisible] = useState(true)

  const isSaveData =
    typeof navigator !== 'undefined' &&
    Boolean(
      (navigator as unknown as { connection?: { saveData?: boolean } }).connection
        ?.saveData
    )

  // IntersectionObserver para pausar si el hero no está visible en pantalla
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting)
      },
      { threshold: 0 }
    )
    observer.observe(el)

    const handleVisibility = () => {
      setIsDocVisible(!document.hidden)
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  // Generar partículas una sola vez con useMemo y semilla fija
  const particles = useMemo<ParticleConfig[]>(() => {
    const count =
      typeof window !== 'undefined' && window.innerWidth < 640 ? 14 : 28
    const list: ParticleConfig[] = []

    for (let i = 0; i < count; i++) {
      list.push({
        id: i,
        left: Math.round(seededRandom(i * 7 + 1) * 100),
        top: Math.round(seededRandom(i * 7 + 2) * 80 + 10),
        sizeScale: seededRandom(i * 7 + 3),
        duration: Math.round((8 + seededRandom(i * 7 + 4) * 8) * 10) / 10,
        delay: -Math.round(seededRandom(i * 7 + 5) * 12 * 10) / 10,
        drift: Math.round(seededRandom(i * 7 + 6) * 60 - 30),
        rotation: Math.round(seededRandom(i * 7 + 7) * 360),
        colorIndex: i % 3,
      })
    }

    return list
  }, [])

  if (!enabled || reducedMotion || !decor.hero || isSaveData) {
    return null
  }

  const isPaused = !isIntersecting || !isDocVisible

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-[5] overflow-hidden ${
        isPaused ? 'season-paused' : ''
      }`}
    >
      {particles.map((p) => {
        switch (decor.hero) {
          case 'snow': {
            const size = Math.round(4 + p.sizeScale * 4)
            const style: CSSProperties & { '--drift'?: string } = {
              left: `${p.left}%`,
              width: size,
              height: size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
            }
            return (
              <span
                key={p.id}
                className="season-fall rounded-full bg-white/80 blur-[0.5px]"
                style={style}
              />
            )
          }

          case 'hearts': {
            const size = Math.round(12 + p.sizeScale * 8)
            const style: CSSProperties & { '--drift'?: string } = {
              left: `${p.left}%`,
              top: 'auto',
              bottom: '-5%',
              width: size,
              height: size,
              animationName: 'season-rise',
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
            }
            return (
              <span key={p.id} className="season-fall" style={style}>
                <svg
                  viewBox="0 0 24 24"
                  width={size}
                  height={size}
                  fill="#fb7185"
                >
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </span>
            )
          }

          case 'bats': {
            const width = Math.round(18 + p.sizeScale * 10)
            const height = Math.round(width * 0.56)
            const style: CSSProperties = {
              left: `${p.left}%`,
              width,
              height,
              animationName: 'season-fly',
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }
            return (
              <span key={p.id} className="season-fall" style={style}>
                <svg
                  viewBox="0 0 32 18"
                  width={width}
                  height={height}
                  fill="#1f1029"
                  opacity={0.8}
                >
                  <path d="M16 8 C14 5 11 3 8 4 C5 5 3 8 0 9 C3 11 7 10 10 12 C12 14 14 17 16 13 C18 17 20 14 22 12 C25 10 29 11 32 9 C29 8 27 5 24 4 C21 3 18 5 16 8 Z" />
                </svg>
              </span>
            )
          }

          case 'confetti': {
            const color = CONFETTI_COLORS[p.colorIndex]
            const style: CSSProperties & { '--drift'?: string } = {
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
            }
            return (
              <span key={p.id} className="season-fall" style={style}>
                <div
                  style={{
                    width: 6,
                    height: 10,
                    backgroundColor: color,
                    transform: `rotate(${p.rotation}deg)`,
                  }}
                />
              </span>
            )
          }

          case 'tricolor-confetti': {
            const color = TRICOLOR_COLORS[p.colorIndex]
            const style: CSSProperties & { '--drift'?: string } = {
              left: `${p.left}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
            }
            return (
              <span key={p.id} className="season-fall" style={style}>
                <div
                  style={{
                    width: 6,
                    height: 10,
                    backgroundColor: color,
                    transform: `rotate(${p.rotation}deg)`,
                  }}
                />
              </span>
            )
          }

          case 'sparkles': {
            const size = Math.round(8 + p.sizeScale * 6)
            const style: CSSProperties = {
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: size,
              height: size,
              animationName: 'season-twinkle-float',
              animationDuration: `${Math.round((3 + p.sizeScale * 3) * 10) / 10}s`,
              animationDelay: `${p.delay}s`,
            }
            return (
              <span key={p.id} className="season-fall" style={style}>
                <svg
                  viewBox="0 0 24 24"
                  width={size}
                  height={size}
                  fill="#60a5fa"
                >
                  <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z" />
                </svg>
              </span>
            )
          }

          default:
            return null
        }
      })}
    </div>
  )
}
