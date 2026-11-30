import { getApiErrorMessage } from '@/lib/apiError'
import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Users,
  Plus,
  ClipboardList,
  Search,
  UserCheck,
  X,
  Check,
  Pencil,
  Pause,
  Play,
  Trash2,
  Loader2,
  HelpCircle,
  AlertTriangle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useRoster } from '../../hooks/useRoster'
import { loyaltyService } from '@/services/loyalty.service'
import type { RosterParticipant } from '@/services/rafflesAdmin.service'
import type { User } from '@/types'

interface RosterPanelProps {
  className?: string
}

function normalize(str: string): string {
  if (!str) return ''
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function RosterPanel({ className = '' }: RosterPanelProps) {
  const {
    participants,
    activeCount,
    total,
    isLoading,
    addParticipant,
    isAdding,
    updateParticipant,
    isUpdating,
    removeParticipant,
    isRemoving,
  } = useRoster()

  const isBusy = isAdding || isUpdating || isRemoving

  // Inputs
  const [singleName, setSingleName] = useState('')
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [bulkText, setBulkText] = useState('')

  // Local filter
  const [filterQuery, setFilterQuery] = useState('')

  // Inline editing
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const editInputRef = useRef<HTMLInputElement>(null)

  // Delete confirmation modal / state
  const [deletingParticipant, setDeletingParticipant] =
    useState<RosterParticipant | null>(null)

  // User search dropdown state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showSearchResults, setShowSearchResults] = useState(false)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // Debounced search for registered clients
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timeout = setTimeout(async () => {
      try {
        const res = await loyaltyService.searchUsers(searchQuery.trim())
        const data = (res as any)?.data ?? res ?? []
        setSearchResults(Array.isArray(data) ? data : [])
      } catch {
        setSearchResults([])
      } finally {
        setIsSearching(false)
      }
    }, 300)

    return () => clearTimeout(timeout)
  }, [searchQuery])

  // Click outside to close client search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setShowSearchResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Focus input when editing starts
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus()
      editInputRef.current.select()
    }
  }, [editingId])

  // 1. Agregar individual
  const handleAddSingle = async () => {
    if (!singleName.trim() || isBusy) return
    const nameToAdd = singleName.trim()
    try {
      const res = await addParticipant({ names: [nameToAdd] })
      setSingleName('')
      const addedCount = res?.added?.length ?? 0
      const skippedCount = res?.skipped?.length ?? 0
      if (addedCount > 0) {
        toast.success(`Se agregó a ${nameToAdd}`)
      }
      if (skippedCount > 0) {
        toast(`${skippedCount} omitido (ya estaba en la lista)`, { icon: '⚠️' })
      }
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo guardar el participante'))
    }
  }

  // 2. Pegar lista
  const handleAddBulk = async () => {
    if (!bulkText.trim() || isBusy) return
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)

    if (lines.length === 0) return

    try {
      const res = await addParticipant({ names: lines })
      setBulkText('')
      setShowBulkModal(false)
      const addedCount = res?.added?.length ?? 0
      const skippedCount = res?.skipped?.length ?? 0
      if (addedCount > 0) {
        toast.success(`Se agregaron ${addedCount} participantes`)
      }
      if (skippedCount > 0) {
        toast(`${skippedCount} omitidos (ya estaban en la lista)`, { icon: '⚠️' })
      }
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo guardar la lista'))
    }
  }

  // 3. Agregar cliente registrado
  const handleSelectUser = async (user: User) => {
    const userId = user._id || (user as any).id
    if (!userId || isBusy) return
    try {
      const res = await addParticipant({ userId })
      setShowSearchResults(false)
      setSearchQuery('')
      const addedCount = res?.added?.length ?? 0
      const skippedCount = res?.skipped?.length ?? 0
      if (addedCount > 0) {
        toast.success(`Se agregó al cliente ${user.name}`)
      }
      if (skippedCount > 0) {
        toast('El cliente ya estaba en la lista', { icon: '⚠️' })
      }
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo guardar el participante'))
    }
  }

  // 4. Iniciar edición de nombre
  const handleStartEdit = (p: RosterParticipant) => {
    setEditingId(p._id)
    setEditingName(p.name)
  }

  // 5. Guardar edición de nombre
  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim() || isBusy) return
    try {
      await updateParticipant({ id, payload: { name: editingName.trim() } })
      setEditingId(null)
      toast.success('Nombre actualizado')
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo actualizar el nombre'))
    }
  }

  // 6. Cambiar estado activo / pausado
  const handleToggleActive = async (p: RosterParticipant) => {
    if (isBusy) return
    try {
      const nextActive = p.isActive === false
      await updateParticipant({ id: p._id, payload: { isActive: nextActive } })
      toast.success(nextActive ? 'Participante activado' : 'Participante pausado')
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo cambiar el estado'))
    }
  }

  // 7. Confirmar eliminación
  const handleConfirmDelete = async () => {
    if (!deletingParticipant || isBusy) return
    const id = deletingParticipant._id
    const name = deletingParticipant.name
    try {
      await removeParticipant(id)
      setDeletingParticipant(null)
      toast.success(`Se eliminó a ${name}`)
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, 'No se pudo eliminar el participante'))
    }
  }

  // Normalización del query de búsqueda
  const q = normalize(filterQuery)

  // Filtro y ordenación: activos primero (ordenados por localeCompare 'es'), luego pausados
  const visible = useMemo(() => {
    const list =
      q === ''
        ? participants
        : participants.filter((p) => normalize(p.name).includes(q))

    return [...list].sort((a, b) => {
      const aActive = a.isActive !== false
      const bActive = b.isActive !== false
      if (aActive !== bActive) {
        return aActive ? -1 : 1
      }
      return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    })
  }, [participants, q])

  return (
    <div
      className={`space-y-4 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 sm:p-6 shadow-xl ${className}`}
    >
      {/* Encabezado */}
      <div className="border-b border-[var(--border-color)] pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Users size={18} className="text-gold" />
            <h3 className="font-bold text-[var(--text-primary)]">
              Participantes
            </h3>
          </div>
          <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs font-semibold text-gold">
            {activeCount} activos de {total}
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <HelpCircle size={12} className="text-gold/70 shrink-0" />
          <span>Esta lista se usa en todos los sorteos</span>
        </div>
      </div>

      {/* Controles para agregar */}
      <div className="space-y-3">
        {/* Input individual */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={singleName}
            onChange={(e) => setSingleName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleAddSingle()
              }
            }}
            disabled={isBusy}
            placeholder="Escribe un nombre y presiona Enter"
            className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleAddSingle}
            disabled={isBusy || !singleName.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-gold px-3.5 py-2 text-xs font-bold text-on-accent transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={14} />
            Agregar
          </button>
        </div>

        {/* Pegar lista + Buscador cliente */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBulkModal(true)}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-gold hover:text-gold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ClipboardList size={13} />
            Pegar lista
          </button>

          {/* Buscador de clientes registrados */}
          <div className="relative flex-1" ref={searchContainerRef}>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setShowSearchResults(true)
                }}
                onFocus={() => setShowSearchResults(true)}
                disabled={isBusy}
                placeholder="Buscar por nombre, teléfono o código BS..."
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none disabled:opacity-50"
              />
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              {isSearching && (
                <Loader2
                  size={12}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 animate-spin text-gold"
                />
              )}
            </div>

            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-1 shadow-xl">
                {searchResults.map((u) => {
                  const uId = u._id || (u as any).id
                  return (
                    <button
                      key={uId}
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSelectUser(u)}
                      className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-gold/10 hover:text-gold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="font-semibold text-[var(--text-primary)] truncate">
                        {u.name}
                        {u.memberCode && (
                          <span className="ml-1.5 font-mono text-xs font-bold text-[var(--gold-text)]">
                            · {u.memberCode}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] shrink-0 ml-2">
                        {u.email || u.phone || 'Cliente'}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Buscador local "Filtrar..." sobre la lista */}
      {participants.length > 0 && (
        <div className="relative">
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filtrar por nombre..."
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/70 pl-8 pr-7 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
          />
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Lista con scroll max-h-[460px] overflow-y-auto */}
      <div className="max-h-[460px] overflow-y-auto space-y-1.5 pr-1">
        {isLoading && participants.length === 0 ? (
          <div className="flex items-center justify-center p-8 text-xs text-[var(--text-muted)]">
            <Loader2 size={16} className="animate-spin text-gold mr-2" />
            Cargando participantes...
          </div>
        ) : participants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-8 text-center text-xs text-[var(--text-muted)]">
            Agrega a las personas que participarán en los sorteos
          </div>
        ) : q !== '' && visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-color)] p-6 text-center text-xs text-[var(--text-muted)]">
            No hay participantes que coincidan con "{filterQuery}"
          </div>
        ) : (
          visible.map((p, index) => {
            const isEditingThis = editingId === p._id
            const isPaused = p.isActive === false

            return (
              <div
                key={p._id}
                className={`flex items-center justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]/60 px-3 py-2 text-xs transition hover:border-gold/30 ${
                  isPaused ? 'opacity-50 bg-[var(--bg-primary)]/30' : ''
                }`}
              >
                {/* Columna izquierda: número + nombre + badges */}
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] w-5 text-right shrink-0">
                    {index + 1}.
                  </span>

                  {isEditingThis ? (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleSaveEdit(p._id)
                          } else if (e.key === 'Escape') {
                            e.preventDefault()
                            setEditingId(null)
                          }
                        }}
                        disabled={isBusy}
                        className="w-full rounded-lg border border-gold bg-[var(--bg-secondary)] px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(p._id)}
                        disabled={isBusy || !editingName.trim()}
                        title="Guardar nombre (Enter)"
                        className="rounded-md bg-gold p-1 text-on-accent transition hover:brightness-110 disabled:opacity-50"
                      >
                        <Check size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        disabled={isBusy}
                        title="Cancelar (Escape)"
                        className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 truncate flex-1 min-w-0">
                      <span
                        className={`font-medium truncate ${
                          isPaused
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                        title={p.name}
                      >
                        {p.name}
                      </span>
                      {p.memberCode && (
                        <span
                          className="rounded border border-gold/30 bg-gold/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--gold-text)] shrink-0"
                          title={`Código: ${p.memberCode}`}
                        >
                          {p.memberCode}
                        </span>
                      )}
                      {p.userId && (
                        <span title="Cliente registrado en la app">
                          <UserCheck size={13} className="text-blue-400 shrink-0" />
                        </span>
                      )}
                      {isPaused && (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.2 text-[10px] font-semibold text-amber-400 shrink-0">
                          Pausado
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Columna derecha: acciones siempre visibles (Editar, Pausar/Activar, Eliminar) */}
                {!isEditingThis && (
                  <div className="flex items-center gap-1 shrink-0">
                    {/* Botón Editar */}
                    <button
                      type="button"
                      onClick={() => handleStartEdit(p)}
                      disabled={isBusy || Boolean(p.userId)}
                      title={
                        p.userId
                          ? 'El nombre viene de la cuenta del cliente'
                          : 'Editar nombre'
                      }
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-gold/15 hover:text-gold disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Pencil size={13} />
                    </button>

                    {/* Botón Pausar / Activar */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      disabled={isBusy}
                      title={p.isActive !== false ? 'Pausar participante' : 'Activar participante'}
                      className={`rounded-lg p-1.5 transition disabled:opacity-50 ${
                        p.isActive !== false
                          ? 'text-[var(--text-muted)] hover:bg-amber-500/15 hover:text-amber-400'
                          : 'text-green-400 hover:bg-green-500/15'
                      }`}
                    >
                      {p.isActive !== false ? <Pause size={13} /> : <Play size={13} />}
                    </button>

                    {/* Botón Eliminar */}
                    <button
                      type="button"
                      onClick={() => setDeletingParticipant(p)}
                      disabled={isBusy}
                      title="Eliminar de la lista"
                      className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-red-500/15 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Modal Pegar lista */}
      {showBulkModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isBusy) setShowBulkModal(false)
          }}
        >
          <div className="w-full max-w-lg rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Pegar lista de participantes
              </h3>
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                disabled={isBusy}
                className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              Pega varios nombres a la vez, uno por línea. Los participantes duplicados serán omitidos automáticamente.
            </p>

            <textarea
              rows={8}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              disabled={isBusy}
              placeholder="Juan Pérez&#10;María Gómez&#10;Carlos Ruiz"
              className="mt-3 w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none font-mono disabled:opacity-50"
            />

            <div className="mt-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                disabled={isBusy}
                className="rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAddBulk}
                disabled={!bulkText.trim() || isBusy}
                className="rounded-full bg-gold px-5 py-2 text-xs font-bold text-on-accent transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isBusy ? 'Agregando...' : 'Agregar nombres'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal accesible de confirmación de eliminación */}
      {deletingParticipant && (
        <div
          role="dialog"
          aria-modal="true"
          className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isBusy) setDeletingParticipant(null)
          }}
        >
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[var(--bg-secondary)] p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h4 className="text-base font-bold text-[var(--text-primary)]">
                  ¿Eliminar participante?
                </h4>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  ¿Eliminar a{' '}
                  <strong className="text-[var(--text-primary)]">
                    {deletingParticipant.name}
                  </strong>{' '}
                  de la lista? No afecta sorteos ya realizados.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingParticipant(null)}
                disabled={isBusy}
                className="rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isBusy}
                className="rounded-full bg-red-500 px-5 py-2 text-xs font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
              >
                {isBusy ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
