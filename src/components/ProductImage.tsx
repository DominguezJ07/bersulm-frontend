import { useState } from 'react'
import { Package } from 'lucide-react'

interface ProductImageProps {
  src?: string | null
  alt: string
  className?: string
  iconClassName?: string
}

export function ProductImage({ src, alt, className, iconClassName }: ProductImageProps) {
  const [failedUrl, setFailedUrl] = useState<string>()

  if (src && failedUrl !== src) {
    return (
      <img
        src={src}
        alt={alt}
        width={320}
        height={320}
        loading="lazy"
        decoding="async"
        className={`h-full w-full max-w-full object-cover ${className ?? ''}`}
        onError={() => setFailedUrl(src)}
      />
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
      <Package aria-hidden="true" strokeWidth={1.5} className={iconClassName ?? 'size-6 sm:size-9'} />
    </div>
  )
}
