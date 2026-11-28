export interface ServiceCardSkeletonProps {
  className?: string
}

export function ServiceCardSkeleton({ className = '' }: ServiceCardSkeletonProps) {
  return (
    <div
      data-testid="service-card-skeleton"
      className={`flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 lg:p-6 ${className}`}
    >
      {/* Fila: cuadro h-12 w-12 rounded-2xl + barra h-3 w-16 rounded-full */}
      <div className="flex items-center gap-3">
        <div className="size-7 shrink-0 lg:size-12 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
        <div className="h-3 w-16 animate-pulse rounded-full bg-[var(--bg-tertiary)]" />
      </div>

      {/* Título: h-6 w-3/4 rounded mt-5 */}
      <div className="mt-5 h-6 w-3/4 animate-pulse rounded bg-[var(--bg-tertiary)]" />

      {/* Descripción: 2 barras h-3 (w-full y w-4/5) mt-3 */}
      <div className="mt-3 space-y-1.5">
        <div className="h-3 w-full animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--bg-tertiary)]" />
      </div>

      {/* Chip: h-6 w-20 rounded-full mt-5 */}
      <div className="mt-5 h-6 w-20 animate-pulse rounded-full bg-[var(--bg-tertiary)]" />

      {/* Pie: línea h-px mt-6; fila mt-5 justify-between con bloque h-8 w-24 rounded y botón h-10 w-28 rounded-full */}
      <div className="mt-auto pt-6">
        <div className="h-px w-full bg-[var(--border-color)]" />
        <div className="mt-2 flex min-w-0 flex-col gap-2 lg:mt-5 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
          <div className="h-4 w-16 animate-pulse lg:h-8 lg:w-24 rounded bg-[var(--bg-tertiary)]" />
          <div className="h-10 w-full animate-pulse lg:w-28 rounded-full bg-[var(--bg-tertiary)]" />
        </div>
      </div>
    </div>
  )
}
export default ServiceCardSkeleton
