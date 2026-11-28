import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  X,
  Search,
  User,
  ShoppingBag,
  Sliders,
  CheckCircle2,
  Sparkles,
  RotateCw,
  Plus,
  Minus,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { adminUsersService } from '@/services/adminUsers.service'
import { leagueAdminService } from '@/services/leagueAdmin.service'
import type { AdminLeagueProduct } from '@/types/league'

export interface PreselectedClient {
  userId: string
  name: string
  memberCode?: string | null
  phone?: string | null
  currentPoints?: number
}

interface AddPointsDialogProps {
  isOpen: boolean
  onClose: () => void
  preselectedClient?: PreselectedClient | null
  season: string
}

type Mode = 'product' | 'manual'

const REASON_SUGGESTIONS = [
  'Referido',
  'Reseña',
  'Corrección',
  'Fidelización',
  'Bonificación especial',
]

export function AddPointsDialog({
  isOpen,
  onClose,
  preselectedClient,
  season,
}: AddPointsDialogProps) {
  const queryClient = useQueryClient()

  // Estado del cliente seleccionado
  const [selectedClient, setSelectedClient] = useState<PreselectedClient | null>(
    preselectedClient || null
  )

  // Búsqueda de clientes
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // Modo y valores
  const [mode, setMode] = useState<Mode>('product')
  const [selectedProduct, setSelectedProduct] = useState<AdminLeagueProduct | null>(null)
  const [manualPoints, setManualPoints] = useState<number>(10)
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (preselectedClient) {
      setSelectedClient(preselectedClient)
    } else {
      setSelectedClient(null)
    }
  }, [preselectedClient, isOpen])

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim())
    }, 300)
    return () => clearTimeout(handler)
  }, [searchQuery])

  // Reset al cerrar
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('')
      setDebouncedQuery('')
      setSelectedProduct(null)
      setManualPoints(10)
      setReason('')
      setMode('product')
    }
  }, [isOpen])

  // Búsqueda de usuarios
  const { data: usersData, isFetching: isSearchingUsers } = useQuery({
    queryKey: ['admin', 'users', 'search', debouncedQuery],
    queryFn: () => adminUsersService.list({ q: debouncedQuery, limit: 8 }),
    enabled: isOpen && !selectedClient && debouncedQuery.length >= 2,
    staleTime: 10 * 1000,
  })

  // Productos de la tienda
  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ['admin', 'league', 'products'],
    queryFn: leagueAdminService.getProducts,
    enabled: isOpen,
    staleTime: 60 * 1000,
  })

  const activeProducts = products.filter((p) => p.isActive)

  // Mutación
  const addPointsMutation = useMutation({
    mutationFn: leagueAdminService.addPoints,
    onSuccess: (res) => {
      toast.success(res?.message || 'Puntos asignados correctamente')
      queryClient.invalidateQueries({ queryKey: ['admin', 'league'] })
      queryClient.invalidateQueries({ queryKey: ['league'] })
      onClose()
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Error al asignar puntos'
      toast.error(msg)
    },
  })

  if (!isOpen) return null

  const pointsToAward =
    mode === 'product' ? selectedProduct?.points ?? 0 : manualPoints

  const currentTotal = selectedClient?.currentPoints ?? 0
  const projectedTotal = Math.max(0, currentTotal + pointsToAward)

  const isFormValid =
    Boolean(selectedClient) &&
    (mode === 'product'
      ? Boolean(selectedProduct && selectedProduct.points > 0)
      : manualPoints !== 0 &&
        manualPoints >= -500 &&
        manualPoints <= 500 &&
        reason.trim().length >= 3 &&
        reason.trim().length <= 120)

  const handleConfirm = () => {
    if (!selectedClient || !isFormValid) return

    addPointsMutation.mutate({
      userId: selectedClient.userId,
      source: mode,
      points: mode === 'manual' ? manualPoints : undefined,
      productId: mode === 'product' ? selectedProduct?._id : undefined,
      reason: mode === 'manual' ? reason.trim() : undefined,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-points-title"
      className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-3xl border border-gold/30 bg-[var(--bg-secondary)] p-6 sm:p-7 shadow-2xl space-y-6 my-auto">
        {/* Cabecera */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold border border-gold/30">
              <Sparkles size={20} />
            </div>
            <div>
              <h2
                id="add-points-title"
                className="text-lg font-bold text-[var(--text-primary)]"
              >
                Sumar o ajustar puntos
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Temporada {season}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--text-primary)]/5 text-[var(--text-secondary)] transition hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Paso 1: Selección de cliente */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
            1. Cliente
          </label>

          {selectedClient ? (
            <div className="flex items-center justify-between rounded-2xl border border-gold/40 bg-gold/10 p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-on-accent font-bold text-sm">
                  {selectedClient.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[var(--text-primary)]">
                      {selectedClient.name}
                    </span>
                    {selectedClient.memberCode && (
                      <span className="rounded-md bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-gold border border-gold/20">
                        {selectedClient.memberCode}
                      </span>
                    )}
                  </div>
                  {selectedClient.phone && (
                    <p className="text-xs text-[var(--text-muted)]">
                      {selectedClient.phone}
                    </p>
                  )}
                </div>
              </div>

              {!preselectedClient && (
                <button
                  type="button"
                  onClick={() => setSelectedClient(null)}
                  className="rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
                >
                  Cambiar
                </button>
              )}
            </div>
          ) : (
            <div className="relative space-y-2">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, código BS o teléfono..."
                  className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
                />
                {isSearchingUsers && (
                  <RotateCw
                    size={16}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-gold"
                  />
                )}
              </div>

              {/* Lista de resultados */}
              {usersData?.clients && usersData.clients.length > 0 && (
                <div className="max-h-44 overflow-y-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-1.5 divide-y divide-[var(--border-color)] shadow-lg">
                  {usersData.clients.map((u) => (
                    <button
                      key={u._id}
                      type="button"
                      onClick={() => {
                        setSelectedClient({
                          userId: u._id,
                          name: u.name,
                          memberCode: u.memberCode,
                          phone: u.phone,
                          currentPoints: 0,
                        })
                        setSearchQuery('')
                      }}
                      className="flex w-full items-center justify-between p-2.5 text-left rounded-xl hover:bg-[var(--bg-secondary)] transition"
                    >
                      <div>
                        <p className="font-semibold text-sm text-[var(--text-primary)]">
                          {u.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {u.phone || u.email}
                        </p>
                      </div>
                      {u.memberCode && (
                        <span className="font-mono text-xs font-bold text-gold">
                          {u.memberCode}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Paso 2: Tipo de asignación */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
            2. Tipo de asignación
          </label>

          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-1">
            <button
              type="button"
              onClick={() => setMode('product')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                mode === 'product'
                  ? 'bg-gold text-on-accent shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ShoppingBag size={14} />
              <span>Producto</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                mode === 'manual'
                  ? 'bg-gold text-on-accent shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sliders size={14} />
              <span>Ajuste manual</span>
            </button>
          </div>

          {/* Contenido modo Producto */}
          {mode === 'product' && (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-muted)]">
                Selecciona el producto adquirido por el cliente en la barbería:
              </p>

              {isLoadingProducts ? (
                <div className="h-28 rounded-2xl bg-[var(--bg-primary)] animate-pulse" />
              ) : activeProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-4 text-center text-xs text-[var(--text-muted)]">
                  No hay productos activos en la tienda.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {activeProducts.map((p) => {
                    const isSelected = selectedProduct?._id === p._id
                    return (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => setSelectedProduct(p)}
                        className={`flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-gold bg-gold/15 ring-1 ring-gold shadow-xs'
                            : 'border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-gold/50'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate text-[var(--text-primary)]">
                            {p.name}
                          </span>
                          <span className="font-extrabold text-[11px] text-gold shrink-0">
                            +{p.points} pts
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)] mt-1">
                          ${p.price.toLocaleString('es-CO')}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {selectedProduct && (
                <p className="text-xs font-semibold text-emerald-400">
                  ✓ Se sumarán +{selectedProduct.points} pts por &ldquo;{selectedProduct.name}&rdquo;.
                </p>
              )}
            </div>
          )}

          {/* Contenido modo Manual */}
          {mode === 'manual' && (
            <div className="space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Puntos a sumar o restar (-500 a 500, no 0)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setManualPoints((p) => Math.max(-500, p - 5))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold hover:text-gold"
                  >
                    <Minus size={16} />
                  </button>

                  <input
                    type="number"
                    min="-500"
                    max="500"
                    value={manualPoints}
                    onChange={(e) => setManualPoints(Number(e.target.value))}
                    className="w-full text-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 text-base font-extrabold text-[var(--text-primary)] focus:border-gold focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setManualPoints((p) => Math.min(500, p + 5))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold hover:text-gold"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[var(--text-secondary)]">
                    Motivo obligatorio
                  </label>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {reason.length}/120
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ej: Bonificación por reseña en Google Maps..."
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
                />

                {/* Sugerencias rápidas */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {REASON_SUGGESTIONS.map((sug) => (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setReason(sug)}
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2 py-1 text-[10px] font-semibold text-[var(--text-secondary)] hover:border-gold hover:text-gold transition"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Resumen */}
        {selectedClient && isFormValid && (
          <div className="rounded-2xl border border-gold/30 bg-gold/10 p-3.5 text-xs text-[var(--text-primary)] space-y-1">
            <span className="font-bold text-[var(--gold-text)] block">
              Resumen de la operación:
            </span>
            <p>
              <strong>{selectedClient.name}</strong>
              {selectedClient.memberCode && ` · ${selectedClient.memberCode}`}
              {' · '}
              <span className={pointsToAward >= 0 ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                {pointsToAward >= 0 ? `+${pointsToAward}` : pointsToAward} pts
              </span>
              {' → '}
              <span>total proyectado: <strong>{projectedTotal} pts</strong></span>
            </p>
          </div>
        )}

        {/* Botones */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)]"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isFormValid || addPointsMutation.isPending}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-bold text-on-accent transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {addPointsMutation.isPending ? (
              <>
                <RotateCw size={16} className="animate-spin" />
                <span>Guardando...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                <span>Confirmar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

