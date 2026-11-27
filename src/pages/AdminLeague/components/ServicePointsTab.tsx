import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Scissors, Sparkles, X, ArrowRight } from 'lucide-react'
import { useServicePoints } from '../hooks/useServicePoints'
import { ServicePointsRow } from './ServicePointsRow'
import { ROUTES } from '@/constants/routes'
import type { Service } from '@/types'

type FilterSegment = 'all' | 'with_points' | 'without_points'

export function ServicePointsTab() {
  const { services, isLoading, updatePoints, savingId } = useServicePoints()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSegment, setFilterSegment] = useState<FilterSegment>('all')

  const totalServices = services.length
  const servicesWithPoints = useMemo(
    () => services.filter((s) => (s.leaguePoints ?? 0) > 0).length,
    [services]
  )
  const servicesWithoutPoints = totalServices - servicesWithPoints

  const filteredAndSortedServices = useMemo(() => {
    let list = [...services]

    // 1. Filtro de búsqueda
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim()
      list = list.filter((s) => s.name.toLowerCase().includes(q))
    }

    // 2. Filtro segmentado
    if (filterSegment === 'with_points') {
      list = list.filter((s) => (s.leaguePoints ?? 0) > 0)
    } else if (filterSegment === 'without_points') {
      list = list.filter((s) => (s.leaguePoints ?? 0) <= 0)
    }

    // 3. Orden: activos primero, luego alfabéticamente por nombre
    list.sort((a, b) => {
      const aActive = a.isActive !== false ? 1 : 0
      const bActive = b.isActive !== false ? 1 : 0
      if (aActive !== bActive) return bActive - aActive
      return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    })

    return list
  }, [services, searchTerm, filterSegment])

  const handleSavePoints = async (id: string, leaguePoints: number) => {
    await updatePoints({ id, leaguePoints })
  }

  return (
    <div className="space-y-6">
      {/* Encabezado y resumen */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-5">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <Scissors size={20} className="text-gold" />
            <span>Puntos por servicio</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Al completar una cita, el cliente suma estos puntos en la Liga.
          </p>
        </div>

        {totalServices > 0 && !isLoading && (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-2 self-start sm:self-auto">
            <Sparkles size={16} className="text-gold" />
            <span className="text-xs font-bold text-[var(--text-primary)]">
              <strong className="text-gold">{servicesWithPoints}</strong> de {totalServices} servicios dan puntos
            </span>
          </div>
        )}
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Buscador */}
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar servicio por nombre..."
            className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2.5 pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none transition"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Segmented Filter */}
        <div className="inline-flex rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1 self-start md:self-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setFilterSegment('all')}
            className={`rounded-xl px-3.5 py-1.5 transition ${
              filterSegment === 'all'
                ? 'bg-gold text-on-accent font-bold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Todos ({totalServices})
          </button>
          <button
            type="button"
            onClick={() => setFilterSegment('with_points')}
            className={`rounded-xl px-3.5 py-1.5 transition ${
              filterSegment === 'with_points'
                ? 'bg-gold text-on-accent font-bold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Con puntos ({servicesWithPoints})
          </button>
          <button
            type="button"
            onClick={() => setFilterSegment('without_points')}
            className={`rounded-xl px-3.5 py-1.5 transition ${
              filterSegment === 'without_points'
                ? 'bg-gold text-on-accent font-bold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sin puntos ({servicesWithoutPoints})
          </button>
        </div>
      </div>

      {/* Lista de filas */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 animate-pulse"
            />
          ))}
        </div>
      ) : totalServices === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)]/50 p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-gold/15 text-gold border border-gold/30">
            <Scissors size={28} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              No hay servicios registrados
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mt-1">
              Créalos en la sección Servicios para configurar los puntos de la Liga.
            </p>
          </div>
          <Link
            to={ROUTES.SERVICES}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 active:scale-95"
          >
            <span>Ir a Servicios</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : filteredAndSortedServices.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-8 text-center text-sm text-[var(--text-muted)]">
          No hay servicios que coincidan con la búsqueda o filtro seleccionado.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAndSortedServices.map((service) => (
            <ServicePointsRow
              key={service._id || service.id}
              service={service}
              onSavePoints={handleSavePoints}
              isSaving={savingId === (service._id || service.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

