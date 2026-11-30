import { Helmet } from 'react-helmet-async'
import { ChevronLeft, ChevronRight, User as UserIcon } from 'lucide-react'
import { useAdminClients } from './hooks/useAdminClients'
import {
  ClientsSummary,
  ClientsToolbar,
  ClientsTable,
  ClientCardMobile,
  ClientDetailDrawer,
} from './components'

export default function AdminClients() {
  const {
    clients,
    total,
    page,
    totalPages,
    summary,
    isLoadingList,
    isLoadingSummary,
    searchInput,
    setSearchInput,
    clearSearch,
    status,
    setStatus,
    sort,
    setSort,
    setPage,
    selectedUserId,
    selectClient,
    backfillCodes,
    isBackfilling,
  } = useAdminClients()

  return (
    <main className="bg-[var(--bg-primary)] px-4 pb-24 pt-8 max-sm:pt-5 text-[var(--text-primary)] sm:px-6 lg:px-10">
      <Helmet>
        <title>Clientes | Administración BERSULM</title>
        <meta
          name="description"
          content="Consulta la información y el historial de cada cliente registrado en BERSULM."
        />
      </Helmet>

      <div className="mx-auto max-w-7xl space-y-6 max-sm:space-y-5">
        {/* Encabezado */}
        <header className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">
            Administración
          </p>
          <h1 className="text-3xl font-semibold sm:text-4xl">Clientes</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Consulta la información y el historial de cada cliente.
          </p>
        </header>

        {/* 1. Resumen */}
        <ClientsSummary
          summary={summary}
          isLoading={isLoadingSummary}
          onBackfill={backfillCodes}
          isBackfilling={isBackfilling}
        />

        {/* 2. Barra de herramientas (Buscador, Filtros, Orden, Total) */}
        <ClientsToolbar
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          onClearSearch={clearSearch}
          status={status}
          onStatusChange={setStatus}
          sort={sort}
          onSortChange={setSort}
          total={total}
        />

        {/* 3. Lista de Clientes: Tabla en lg+, Tarjetas en móvil/tablet */}
        <div className="hidden lg:block">
          <ClientsTable
            clients={clients}
            isLoading={isLoadingList}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            onSelectClient={selectClient}
          />
        </div>

        <div className="block lg:hidden space-y-3">
          {isLoadingList ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="mobile-card animate-pulse rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-[var(--bg-tertiary)]" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-32 rounded bg-[var(--bg-tertiary)]" />
                    <div className="h-3 w-44 rounded bg-[var(--bg-tertiary)]" />
                  </div>
                </div>
                <div className="h-8 rounded-xl bg-[var(--bg-tertiary)]" />
              </div>
            ))
          ) : clients.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-10 text-center text-xs text-[var(--text-muted)]">
              <UserIcon size={36} className="mx-auto mb-2 text-gold/30" />
              No hay clientes que coincidan con la búsqueda
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {clients.map((client) => {
                  const id = client._id
                  return (
                    <ClientCardMobile
                      key={id}
                      client={client}
                      onSelect={selectClient}
                    />
                  )
                })}
              </div>

              {/* Paginación móvil */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-2 pt-2 text-xs">
                  <span className="text-[var(--text-muted)]">
                    Página{' '}
                    <strong className="text-[var(--text-primary)]">{page}</strong>{' '}
                    de{' '}
                    <strong className="text-[var(--text-primary)]">
                      {totalPages}
                    </strong>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage(page - 1)}
                      disabled={page <= 1}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={14} />
                      Anterior
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage(page + 1)}
                      disabled={page >= totalPages}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-1.5 font-medium text-[var(--text-primary)] transition hover:border-gold hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Siguiente
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* 4. Panel lateral de detalle del cliente */}
        <ClientDetailDrawer
          clientId={selectedUserId}
          isOpen={Boolean(selectedUserId)}
          onClose={() => selectClient(null)}
        />
      </div>
    </main>
  )
}
