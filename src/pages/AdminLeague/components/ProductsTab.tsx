import { useState } from 'react'
import { Plus, Edit2, Eye, EyeOff, Trash2, ShoppingBag, Sparkles } from 'lucide-react'
import { useLeagueProducts } from '../hooks/useLeagueProducts'
import { ProductFormModal } from './ProductFormModal'
import type { AdminLeagueProduct } from '@/types/league'

export function ProductsTab() {
  const {
    products,
    isLoading,
    createProduct,
    isCreating,
    updateProduct,
    isUpdating,
    toggleActive,
    isToggling,
    deleteProduct,
    isDeleting,
  } = useLeagueProducts()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<AdminLeagueProduct | null>(null)

  const handleOpenCreate = () => {
    setEditingProduct(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (p: AdminLeagueProduct) => {
    setEditingProduct(p)
    setModalOpen(true)
  }

  const handleDelete = async (p: AdminLeagueProduct) => {
    const ok = window.confirm(
      `¿Deseas eliminar "${p.name}"? Si tiene compras registradas se ocultará en lugar de eliminarse permanentemente.`
    )
    if (!ok) return
    await deleteProduct(p._id)
  }

  const handleFormSubmit = async (formData: FormData) => {
    if (editingProduct) {
      await updateProduct({ id: editingProduct._id, formData })
    } else {
      await createProduct(formData)
    }
  }

  return (
    <div className="space-y-6">
      {/* Barra superior con botón crear */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Catálogo de productos
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Los productos que los clientes compran en la barbería para sumar puntos a la Liga.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 active:scale-95 shadow-sm self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Nuevo producto</span>
        </button>
      </div>

      {/* Grid de productos */}
      {isLoading ? (
        <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] min-w-0 p-2 sm:p-4 space-y-3 animate-pulse"
            >
              <div className="aspect-square w-full rounded-2xl bg-[var(--bg-tertiary)]" />
              <div className="h-4 w-28 max-w-full rounded bg-[var(--bg-tertiary)]" />
              <div className="h-3 w-36 max-w-full rounded bg-[var(--bg-tertiary)]" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)]/50 p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-gold/15 text-gold border border-gold/30">
            <ShoppingBag size={28} />
          </div>
          <div>
            <h4 className="text-base font-bold text-[var(--text-primary)]">
              Crea tu primer producto
            </h4>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mt-1">
              Agrega ceras, aceites, champús o lociones que los clientes puedan adquirir en el local para sumar puntos.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-xs font-bold text-on-accent transition hover:brightness-110 active:scale-95"
          >
            <Plus size={16} />
            <span>Crear producto</span>
          </button>
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4 lg:grid-cols-4">
          {products.map((p) => {
            const isActive = p.isActive !== false
            return (
              <div
                key={p._id}
                className={`group flex min-w-0 flex-col justify-between rounded-3xl border transition overflow-hidden ${
                  isActive
                    ? 'border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-gold/50'
                    : 'border-[var(--border-color)] bg-[var(--bg-secondary)]/60 opacity-75'
                }`}
              >
                {/* Imagen */}
                <div className="relative aspect-square w-full bg-[var(--bg-primary)] overflow-hidden">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="h-full w-full max-w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--text-muted)]">
                      <ShoppingBag size={36} strokeWidth={1.5} className="max-sm:size-6" />
                    </div>
                  )}

                  {/* Badges superiores */}
                  <div className="absolute inset-x-1 top-1 flex min-w-0 flex-wrap items-center justify-between gap-0.5 sm:inset-x-2.5 sm:top-2.5 sm:gap-1 pointer-events-none">
                    <span
                      className={`rounded-full px-1 py-0.5 text-[9px] sm:px-2 sm:text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-xs ${
                        isActive
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-zinc-800/80 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      {isActive ? 'Activo' : 'Oculto'}
                    </span>

                    <span className="rounded-full border border-gold/40 bg-gold px-1 py-0.5 text-[10px] whitespace-nowrap sm:px-2 font-extrabold text-on-accent shadow-xs">
                      +{p.points} pts
                    </span>
                  </div>
                </div>

                {/* Contenido */}
                <div className="min-w-0 p-2 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
                  <div>
                    <h4 className="line-clamp-2 wrap-anywhere text-[13px] font-bold leading-tight text-[var(--text-primary)] sm:line-clamp-1 sm:text-sm" title={p.name}>
                      {p.name}
                    </h4>
                    {p.description && (
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 wrap-anywhere mt-1">
                        {p.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--border-color)] flex min-w-0 flex-col items-start gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <div>
                      <span className="text-[10px] text-[var(--text-muted)] block uppercase">
                        Precio
                      </span>
                      <span className="whitespace-nowrap text-xs sm:text-sm font-extrabold text-[var(--text-primary)]">
                        ${p.price.toLocaleString('es-CO')}
                      </span>
                    </div>

                    {/* Acciones */}
                    <div className="flex w-full min-w-0 items-center gap-0.5 sm:w-auto sm:gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        className="flex h-8 min-w-0 flex-1 items-center justify-center sm:w-8 sm:flex-none rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold hover:text-gold transition"
                        title="Editar"
                      >
                        <Edit2 size={14} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleActive({ id: p._id, isActive: !isActive })}
                        disabled={isToggling}
                        className="flex h-8 min-w-0 flex-1 items-center justify-center sm:w-8 sm:flex-none rounded-xl border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold hover:text-gold transition"
                        title={isActive ? 'Ocultar producto' : 'Mostrar producto'}
                      >
                        {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        disabled={isDeleting}
                        className="flex h-8 min-w-0 flex-1 items-center justify-center sm:w-8 sm:flex-none rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal Crear / Editar */}
      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        product={editingProduct}
        onSubmit={handleFormSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  )
}

