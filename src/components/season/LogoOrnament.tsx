import { useSeasonEffects } from './useSeasonEffects'

interface LogoOrnamentProps {
  size?: number
}

export function LogoOrnament({ size = 18 }: LogoOrnamentProps) {
  const { decor, enabled } = useSeasonEffects()

  if (!enabled || !decor.ornament) {
    return null
  }

  const renderOrnamentSvg = () => {
    switch (decor.ornament) {
      case 'bow':
        // Dos lazos y nudo rojos (#dc2626) con borde #7f1d1d
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Lazo izquierdo */}
            <path
              d="M11 11 C4 5 1 12 10 14 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />
            {/* Lazo derecho */}
            <path
              d="M13 11 C20 5 23 12 14 14 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />
            {/* Colas de la cinta */}
            <path
              d="M10 14 L6 22 L9 20 L11 22 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1"
            />
            <path
              d="M14 14 L18 22 L15 20 L13 22 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1"
            />
            {/* Nudo central */}
            <circle
              cx="12"
              cy="12"
              r="3"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1.2"
            />
          </svg>
        )

      case 'pumpkin':
        // Círculo achatado naranja (#f97316) con tallo verde (#15803d)
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Tallo */}
            <path
              d="M11 3 C11 6 15 7 13 9"
              stroke="#15803d"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Cuerpo achatado */}
            <ellipse cx="12" cy="15" rx="9" ry="7" fill="#f97316" />
            {/* Gajos / líneas de relieve */}
            <path
              d="M8 8.5 C6.5 11 6.5 19 8 21.5 M16 8.5 C17.5 11 17.5 19 16 21.5 M12 8 L12 22"
              stroke="#ea580c"
              strokeWidth="1"
            />
          </svg>
        )

      case 'heart':
        // Corazón rosa (#fb7185)
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="#fb7185"
            />
          </svg>
        )

      case 'sparkle':
        // Estrella de 4 puntas dorada (#facc15)
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5 Z"
              fill="#facc15"
            />
          </svg>
        )

      case 'bowtie':
        // Corbatín azul (#2563eb) con nudo #1e3a8a
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M10 12 L3 6 L3 18 Z"
              fill="#2563eb"
              stroke="#1e3a8a"
              strokeWidth="1"
            />
            <path
              d="M14 12 L21 6 L21 18 Z"
              fill="#2563eb"
              stroke="#1e3a8a"
              strokeWidth="1"
            />
            <rect
              x="9.5"
              y="9.5"
              width="5"
              height="5"
              rx="1.5"
              fill="#1e3a8a"
            />
          </svg>
        )

      case 'ball':
        // Balón blanco (#ffffff) con pentágonos negros (#111827)
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="#ffffff"
              stroke="#111827"
              strokeWidth="1.2"
            />
            <polygon
              points="12,8 15.5,10.5 14,14.5 10,14.5 8.5,10.5"
              fill="#111827"
            />
            <line x1="12" y1="8" x2="12" y2="2" stroke="#111827" strokeWidth="1.2" />
            <line x1="15.5" y1="10.5" x2="21" y2="9" stroke="#111827" strokeWidth="1.2" />
            <line x1="14" y1="14.5" x2="18" y2="20" stroke="#111827" strokeWidth="1.2" />
            <line x1="10" y1="14.5" x2="6" y2="20" stroke="#111827" strokeWidth="1.2" />
            <line x1="8.5" y1="10.5" x2="3" y2="9" stroke="#111827" strokeWidth="1.2" />
          </svg>
        )

      default:
        return null
    }
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-1.5 -top-1.5 drop-shadow z-10"
    >
      {renderOrnamentSvg()}
    </span>
  )
}
