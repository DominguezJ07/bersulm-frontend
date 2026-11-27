import { Search, X, ArrowUpDown } from 'lucide-react'

interface ClientsToolbarProps {
  searchInput: string
  onSearchChange: (value: string) => void
  onClearSearch: () => void
  status: 'all' | 'active' | 'blocked'
  onStatusChange: (status: 'all' | 'active' | 'blocked') => void
  sort: string
  onSortChange: (sort: string) => void
  total: number
}

export function ClientsToolbar({
  searchInput,
  onSearchChange,
  onClearSearch,
  status,
  onStatusChange,
  sort,
  onSortChange,
  total,
}: ClientsToolbarProps) {
  const statusOptions: Array<{ label: string; value: 'all' | 'active' | 'blocked' }> = [
    { label: 'Todos', value: 'all' },
    { label: 'Activos', value: 'active' },
    { label: 'Bloqueados', value: 'blocked' },
  ]

  const sortOptions = [
    { label: 'Más recientes', value: 'recent' },
    { label: 'Nombre A–Z', value: 'name' },
    { label: 'Código', value: 'code' },
    { label: 'Más visitas', value: 'visits' },
  ]

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5 shadow-sm">
      {/* Fila superior: Buscador + Contador */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Buscador */}
        <div className="relative flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nombre, correo, teléfono o código BS…"
            className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] py-2.5 pl-10 pr-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none sm:text-sm"
          />
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={onClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Limpiar búsqueda"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Contador */}
        <div className="flex items-center justify-end px-1 sm:px-0">
          <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-semibold text-[var(--gold-text)]">
            {total} {total === 1 ? 'cliente' : 'clientes'}
          </span>
        </div>
      </div>

      {/* Fila inferior: Segmentado Estado + Selector de Orden */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3">
        {/* Segmentado Todos / Activos / Bloqueados */}
        <div className="flex items-center gap-1 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-1">
          {statusOptions.map((opt) => {
            const isActive = status === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusChange(opt.value)}
                className={`rounded-xl px-3 py-1.5 text-xs transition ${
                  isActive
                    ? 'border border-gold/40 bg-gold/15 font-bold text-gold shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        {/* Selector de Orden */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="sort-select"
            className="flex items-center gap-1 text-xs text-[var(--text-muted)]"
          >
            <ArrowUpDown size={13} />
            <span>Ordenar:</span>
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-gold focus:outline-none"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
