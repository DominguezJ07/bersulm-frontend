import { useSeasonEffects } from './useSeasonEffects'

interface DecorStripProps {
  position: 'header' | 'footer'
}

const LIGHT_COLORS = ['#ef4444', '#facc15', '#22c55e', '#3b82f6'] as const
const LIGHT_POSITIONS = [50, 150, 250, 350, 450, 550, 650, 750, 850, 950, 1050, 1150] as const

export function DecorStrip({ position }: DecorStripProps) {
  const { decor, enabled } = useSeasonEffects()

  if (!enabled || !decor.strip) {
    return null
  }

  // 1. Guirnalda de luces navideñas
  if (decor.strip === 'lights') {
    const verticalClass = position === 'header' ? '-bottom-3 h-6' : '-top-3 h-6'
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 overflow-hidden z-20 ${verticalClass}`}
      >
        <svg
          viewBox="0 0 1200 24"
          preserveAspectRatio="none"
          className="h-full w-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cable curvo en ondas suaves */}
          <path
            d="M0,6 Q50,14 100,6 T200,6 T300,6 T400,6 T500,6 T600,6 T700,6 T800,6 T900,6 T1000,6 T1100,6 T1200,6"
            stroke="#14532d"
            strokeWidth="1.5"
            fill="none"
          />

          {/* 12 focos con animación season-twinkle */}
          {LIGHT_POSITIONS.map((x, i) => {
            const color = LIGHT_COLORS[i % LIGHT_COLORS.length]
            return (
              <g
                key={i}
                className="season-twinkle"
                style={{ animationDelay: `${i * 0.25}s` }}
              >
                {/* Casquillo */}
                <rect x={x - 2} y={9} width={4} height={3} fill="#14532d" rx={0.5} />
                {/* Foco de elipse rx 3 ry 5 */}
                <ellipse cx={x} cy={16} rx={3} ry={5} fill={color} />
                {/* Brillo */}
                <ellipse cx={x - 1} cy={14.5} rx={1} ry={2} fill="#ffffff" opacity={0.6} />
              </g>
            )
          })}
        </svg>
      </div>
    )
  }

  // 2. Telaraña de Halloween en esquina
  if (decor.strip === 'web') {
    if (position === 'header') {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-16 w-16 overflow-hidden z-20"
        >
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ stroke: 'var(--text-muted)', opacity: 0.5 }}
          >
            {/* Líneas radiales saliendo de (64, 0) */}
            <line x1="64" y1="0" x2="0" y2="0" strokeWidth="1" />
            <line x1="64" y1="0" x2="16" y2="36" strokeWidth="1" />
            <line x1="64" y1="0" x2="36" y2="54" strokeWidth="1" />
            <line x1="64" y1="0" x2="64" y2="64" strokeWidth="1" />
            {/* 3 arcos concéntricos */}
            <path d="M46,0 Q50,10 56,16 Q60,18 64,18" strokeWidth="1" />
            <path d="M30,0 Q36,18 46,30 Q54,34 64,34" strokeWidth="1" />
            <path d="M12,0 Q22,28 36,44 Q48,50 64,50" strokeWidth="1" />
          </svg>
        </div>
      )
    }

    // footer: esquina izquierda inferior
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 bottom-0 h-16 w-16 overflow-hidden z-20"
      >
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ stroke: 'var(--text-muted)', opacity: 0.5 }}
        >
          {/* Líneas radiales saliendo de (0, 64) */}
          <line x1="0" y1="64" x2="64" y2="64" strokeWidth="1" />
          <line x1="0" y1="64" x2="48" y2="28" strokeWidth="1" />
          <line x1="0" y1="64" x2="28" y2="10" strokeWidth="1" />
          <line x1="0" y1="64" x2="0" y2="0" strokeWidth="1" />
          {/* 3 arcos concéntricos */}
          <path d="M18,64 Q14,54 8,48 Q4,46 0,46" strokeWidth="1" />
          <path d="M34,64 Q28,46 18,34 Q10,30 0,30" strokeWidth="1" />
          <path d="M52,64 Q42,36 28,20 Q16,14 0,14" strokeWidth="1" />
        </svg>
      </div>
    )
  }

  // 3. Línea dorada con destello
  if (decor.strip === 'gold-line') {
    const verticalClass = position === 'header' ? 'bottom-0' : 'top-0'
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 h-[2px] overflow-hidden z-20 ${verticalClass}`}
      >
        <div className="season-shimmer h-full w-full bg-gradient-to-r from-transparent via-[#facc15] to-transparent" />
      </div>
    )
  }

  // 4. Franja tricolor (Colombia)
  if (decor.strip === 'tricolor') {
    const verticalClass = position === 'header' ? '-bottom-[6px]' : '-top-[6px]'
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 h-[6px] flex flex-col overflow-hidden z-20 ${verticalClass}`}
      >
        <div className="h-[2px] w-full" style={{ backgroundColor: '#fcd116' }} />
        <div className="h-[2px] w-full" style={{ backgroundColor: '#003893' }} />
        <div className="h-[2px] w-full" style={{ backgroundColor: '#ce1126' }} />
      </div>
    )
  }

  return null
}
