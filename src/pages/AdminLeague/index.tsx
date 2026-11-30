import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Trophy, Scissors, ShoppingBag, Award, History, Plus } from 'lucide-react'
import { SeasonSelector } from './components/SeasonSelector'
import { StandingsTab } from './components/StandingsTab'
import { AddPointsDialog, type PreselectedClient } from './components/AddPointsDialog'
import { ServicePointsTab } from './components/ServicePointsTab'
import { ProductsTab } from './components/ProductsTab'
import { PrizesTab } from './components/PrizesTab'
import { EntriesTab } from './components/EntriesTab'

type TabId = 'standings' | 'services' | 'products' | 'prizes' | 'entries'

const TAB_PARAM_MAP: Record<string, TabId> = {
  ranking: 'standings',
  servicios: 'services',
  tienda: 'products',
  premios: 'prizes',
  movimientos: 'entries',
}

const TAB_TO_PARAM: Record<TabId, string> = {
  standings: 'ranking',
  services: 'servicios',
  products: 'tienda',
  prizes: 'premios',
  entries: 'movimientos',
}

function getCurrentSeason(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

export default function AdminLeague() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [season, setSeason] = useState(getCurrentSeason)

  const tabParam = searchParams.get('tab')
  const initialTab: TabId = (tabParam && TAB_PARAM_MAP[tabParam]) || 'standings'
  const [activeTab, setActiveTab] = useState<TabId>(initialTab)

  useEffect(() => {
    if (tabParam && TAB_PARAM_MAP[tabParam]) {
      setActiveTab(TAB_PARAM_MAP[tabParam])
    }
  }, [tabParam])

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId)
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set('tab', TAB_TO_PARAM[tabId])
        return next
      },
      { replace: true }
    )
  }

  const [addPointsOpen, setAddPointsOpen] = useState(false)
  const [preselectedClient, setPreselectedClient] = useState<PreselectedClient | null>(null)

  const handleOpenAddPoints = (client?: PreselectedClient) => {
    setPreselectedClient(client || null)
    setAddPointsOpen(true)
  }

  const tabs: { id: TabId; label: string; icon: typeof Trophy }[] = [
    { id: 'standings', label: 'Ranking', icon: Trophy },
    { id: 'services', label: 'Puntos por servicio', icon: Scissors },
    { id: 'products', label: 'Tienda', icon: ShoppingBag },
    { id: 'prizes', label: 'Premios y cierre', icon: Award },
    { id: 'entries', label: 'Movimientos', icon: History },
  ]

  return (
    <>
      <Helmet>
        <title>Liga Admin | BERSULM</title>
        <meta
          name="description"
          content="Panel de administración de la Liga Bersulm: ranking, puntos por servicio, tienda, premios, cierre y movimientos."
        />
      </Helmet>

      <main className="min-h-dvh bg-[var(--bg-primary)] px-4 sm:px-8 py-8 max-sm:py-5 sm:py-12 text-[var(--text-primary)]">
        <div className="mx-auto max-w-[var(--container-max)] space-y-8 max-sm:space-y-5">
          {/* Encabezado */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 max-sm:gap-3 border-b border-[var(--border-color)] pb-6 max-sm:pb-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--gold-text)]">
                Administración
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)]">
                Liga Bersulm
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Gestiona la clasificación mensual, puntos por servicio, tienda de productos y entrega de premios.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <SeasonSelector season={season} onChange={setSeason} />

              <button
                type="button"
                onClick={() => handleOpenAddPoints()}
                className="mobile-primary-action inline-flex items-center gap-2 rounded-2xl bg-gold px-5 py-2.5 text-sm font-bold text-on-accent shadow-md transition hover:brightness-110 active:scale-95"
              >
                <Plus size={18} />
                <span>Sumar puntos</span>
              </button>
            </div>
          </header>

          {/* Pestañas accesibles */}
          <div
            role="tablist"
            aria-label="Pestañas de la Liga"
            className="flex items-center gap-1 max-sm:flex-wrap sm:gap-2 overflow-x-auto no-scrollbar border-b border-[var(--border-color)] pb-px"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id
              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`panel-${id}`}
                  onClick={() => handleTabChange(id)}
                  className={`mobile-secondary-action flex items-center gap-2 max-sm:gap-1 rounded-t-2xl px-4 max-sm:px-2 sm:px-6 py-3 text-xs sm:text-sm font-bold transition whitespace-nowrap border-b-2 ${
                    isActive
                      ? 'border-gold bg-[var(--bg-secondary)] text-gold'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/50'
                  }`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              )
            })}
          </div>

          {/* Contenido de la pestaña activa */}
          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="pt-2 focus:outline-none"
          >
            {activeTab === 'standings' && (
              <StandingsTab
                season={season}
                onOpenAddPoints={handleOpenAddPoints}
              />
            )}

            {activeTab === 'services' && <ServicePointsTab />}

            {activeTab === 'products' && <ProductsTab />}

            {activeTab === 'prizes' && <PrizesTab season={season} />}

            {activeTab === 'entries' && <EntriesTab season={season} />}
          </div>
        </div>
      </main>

      {/* Modal global de sumar/ajustar puntos */}
      <AddPointsDialog
        isOpen={addPointsOpen}
        onClose={() => {
          setAddPointsOpen(false)
          setPreselectedClient(null)
        }}
        preselectedClient={preselectedClient}
        season={season}
      />
    </>
  )
}
