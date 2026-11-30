import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  X,
  Copy,
  Check,
  MessageCircle,
  Phone,
  Mail,
  AlertTriangle,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  ExternalLink,
  RotateCw,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { formatShortDate } from '@/lib/dates'
import { getApiErrorMessage } from '@/lib/apiError'
import { useClientDetail } from '../hooks/useClientDetail'
import { ClientOverview } from './detail/ClientOverview'
import { ClientAppointments } from './detail/ClientAppointments'
import { ClientLoyalty } from './detail/ClientLoyalty'
import { ClientRaffles } from './detail/ClientRaffles'
import { ClientReviews } from './detail/ClientReviews'

interface ClientDetailDrawerProps {
  clientId: string | null
  isOpen: boolean
  onClose: () => void
}

type TabType = 'overview' | 'appointments' | 'loyalty' | 'raffles' | 'reviews'

function getInitials(name: string): string {
  if (!name) return 'U'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return parts[0].slice(0, 2).toUpperCase()
}

function formatJoinedDate(dateStr?: string): string {
  if (!dateStr) return 'Cliente'
  const formatted = formatShortDate(dateStr, '')
  return formatted ? `Cliente desde ${formatted}` : 'Cliente'
}

function formatBirthday(bday: any): string | null {
  if (!bday) return null
  if (typeof bday === 'object' && bday.day && bday.month) {
    const months = [
      'ene',
      'feb',
      'mar',
      'abr',
      'may',
      'jun',
      'jul',
      'ago',
      'sep',
      'oct',
      'nov',
      'dic',
    ]
    const monthName = months[bday.month - 1] || `${bday.month}`
    return `🎂 ${bday.day} ${monthName}`
  }
  return null
}

function getWhatsAppUrl(phone?: string | null): string | null {
  if (!phone) return null
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('57') && digits.length > 10) {
    digits = digits.slice(2)
  }
  if (!digits) return null
  return `https://wa.me/57${digits}`
}

export function ClientDetailDrawer({
  clientId,
  isOpen,
  onClose,
}: ClientDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [copiedCode, setCopiedCode] = useState(false)
  const [confirmBlockOpen, setConfirmBlockOpen] = useState(false)

  const {
    client,
    isLoading,
    isError,
    error,
    refetch,
    setStatus,
    isUpdatingStatus,
    addToRoster,
    isAddingToRoster,
  } = useClientDetail(clientId)

  // Cerrar al presionar la tecla Escape
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmBlockOpen) {
          setConfirmBlockOpen(false)
        } else {
          onClose()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, confirmBlockOpen, onClose])

  // Prevenir scroll en el fondo cuando el drawer esté abierto
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = originalOverflow
      }
    }
  }, [isOpen])

  // Resetear confirmaciones y pestaña al cambiar de cliente
  useEffect(() => {
    if (clientId) {
      setConfirmBlockOpen(false)
      setActiveTab('overview')
      setCopiedCode(false)
    }
  }, [clientId])

  const handleCopyCode = async () => {
    if (!client?.user?.memberCode) return
    try {
      await navigator.clipboard.writeText(client.user.memberCode)
      setCopiedCode(true)
      toast.success('Código copiado al portapapeles')
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      toast.error('No se pudo copiar el código')
    }
  }

  const handleConfirmToggleBlock = async () => {
    if (!client) return
    const isCurrentlyBlocked = !client.user.isActive
    try {
      await setStatus(isCurrentlyBlocked)
      setConfirmBlockOpen(false)
    } catch {
      // El error ya es manejado por el hook
    }
  }

  const handleAddToRoster = async () => {
    if (!client) return
    try {
      await addToRoster()
    } catch {
      // Manejado por el hook
    }
  }

  if (!isOpen) return null

  const user = client?.user
  const isBlocked = user ? !user.isActive : false
  const waUrl = getWhatsAppUrl(user?.phone)
  const telUrl = user?.phone ? `tel:${user.phone}` : null
  const mailUrl = user?.email ? `mailto:${user.email}` : null
  const bdayBadge = formatBirthday(user?.birthday)
  const inRoster = Boolean(client?.raffles?.inRoster)

  const tabs: { id: TabType; label: string; count?: number }[] = [
    { id: 'overview', label: 'Resumen' },
    { id: 'appointments', label: 'Citas', count: client?.appointments?.length },
    { id: 'loyalty', label: 'Fidelidad' },
    {
      id: 'raffles',
      label: 'Sorteos',
      count: client?.raffles?.wins?.length,
    },
    { id: 'reviews', label: 'Reseñas', count: client?.reviews?.length },
  ]

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* 1. Fondo oscuro con backdrop blur (clic afuera cierra) */}
      <div
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 2. Panel lateral derecho */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-drawer-title"
        className="modal-drawer fixed inset-y-0 right-0 z-[61] flex w-full min-w-0 max-w-xl flex-col border-l border-[var(--border-color)] bg-[var(--bg-primary)] shadow-2xl transition-transform duration-300 ease-out motion-safe:animate-in motion-safe:slide-in-from-right"
      >
        {/* Cabecera superior: Botón cerrar */}
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-5 py-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Ficha del cliente
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="rounded-xl border border-[var(--border-color)] p-2 text-[var(--text-muted)] transition hover:border-gold hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <X size={18} />
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {isLoading ? (
            /* ESQUELETO DE CARGA */
            <div className="animate-pulse space-y-5">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 rounded-2xl bg-[var(--bg-secondary)]" />
                <div className="space-y-2.5 flex-1">
                  <div className="h-5 w-48 rounded bg-[var(--bg-secondary)]" />
                  <div className="h-7 w-32 rounded bg-[var(--bg-secondary)]" />
                  <div className="h-4 w-40 rounded bg-[var(--bg-secondary)]" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-9 rounded-xl bg-[var(--bg-secondary)]" />
                <div className="h-9 rounded-xl bg-[var(--bg-secondary)]" />
                <div className="h-9 rounded-xl bg-[var(--bg-secondary)]" />
              </div>
              <div className="h-10 rounded-xl bg-[var(--bg-secondary)]" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 rounded-2xl bg-[var(--bg-secondary)]"
                  />
                ))}
              </div>
            </div>
          ) : isError || !client || !user ? (
            /* MENSAJE DE ERROR */
            <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center space-y-3 my-6">
              <AlertTriangle size={36} className="mx-auto text-red-400" />
              <h3 className="text-base font-bold text-red-400">
                No se pudo cargar la información del cliente
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {getApiErrorMessage(error, 'Ocurrió un error al obtener la ficha detallada. Verifica tu conexión o intenta nuevamente.')}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-400/20 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-400/30 transition"
              >
                <RotateCw size={14} />
                Reintentar
              </button>
            </div>
          ) : (
            /* DATOS DEL CLIENTE */
            <>
              {/* ENCABEZADO PRINCIPAL */}
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Avatar */}
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-16 w-16 max-w-full shrink-0 rounded-2xl object-cover border border-gold/40 shadow-sm"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gradient-to-br from-gold/25 via-gold/10 to-transparent font-bold text-xl text-gold shadow-sm">
                    {getInitials(user.name)}
                  </div>
                )}

                {/* Info & Código */}
                <div className="min-w-0 flex-1 space-y-2">
                  <h2
                    id="client-drawer-title"
                    className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate"
                  >
                    {user.name}
                  </h2>

                  {/* Código grande en font-mono con botón copiar */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-base font-bold tracking-wider text-gold bg-gold/10 border border-gold/30 px-3 py-1 rounded-xl">
                      {user.memberCode || 'SIN CÓDIGO'}
                    </span>
                    {user.memberCode && (
                      <button
                        type="button"
                        onClick={handleCopyCode}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-gold hover:border-gold transition"
                        title="Copiar código de cliente"
                      >
                        {copiedCode ? (
                          <Check size={13} className="text-green-400" />
                        ) : (
                          <Copy size={13} />
                        )}
                        <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    )}
                  </div>

                  {/* Chips: Cliente desde, Cumpleaños, Estado */}
                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                    <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      {formatJoinedDate(user.createdAt)}
                    </span>

                    {bdayBadge && (
                      <span className="rounded-full border border-pink-500/30 bg-pink-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-pink-400">
                        {bdayBadge}
                      </span>
                    )}

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isBlocked
                          ? 'border-red-500/30 bg-red-500/10 text-red-400'
                          : 'border-green-500/30 bg-green-500/10 text-green-400'
                      }`}
                    >
                      {isBlocked ? 'Bloqueado' : 'Activo'}
                    </span>
                  </div>
                </div>
              </div>

              {/* ACCIONES DE CONTACTO: WhatsApp, Llamar, Correo */}
              <div className="grid min-w-0 grid-cols-3 gap-2 pt-1">
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-green-500/30 bg-green-500/10 py-2 px-1.5 text-xs font-semibold sm:px-3 text-green-400 hover:bg-green-500/20 transition"
                  >
                    <MessageCircle size={14} />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 px-1.5 text-xs font-semibold sm:px-3 text-[var(--text-muted)] opacity-50 cursor-not-allowed"
                    title="Sin teléfono registrado"
                  >
                    <MessageCircle size={14} />
                    <span>WhatsApp</span>
                  </button>
                )}

                {telUrl ? (
                  <a
                    href={telUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 py-2 px-1.5 text-xs font-semibold sm:px-3 text-blue-400 hover:bg-blue-500/20 transition"
                  >
                    <Phone size={14} />
                    <span>Llamar</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 px-1.5 text-xs font-semibold sm:px-3 text-[var(--text-muted)] opacity-50 cursor-not-allowed"
                    title="Sin teléfono registrado"
                  >
                    <Phone size={14} />
                    <span>Llamar</span>
                  </button>
                )}

                {mailUrl ? (
                  <a
                    href={mailUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-500/30 bg-purple-500/10 py-2 px-1.5 text-xs font-semibold sm:px-3 text-purple-400 hover:bg-purple-500/20 transition"
                  >
                    <Mail size={14} />
                    <span>Correo</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 px-1.5 text-xs font-semibold sm:px-3 text-[var(--text-muted)] opacity-50 cursor-not-allowed"
                  >
                    <Mail size={14} />
                    <span>Correo</span>
                  </button>
                )}
              </div>

              {/* PESTAÑAS ACCESIBLES (role="tablist") */}
              <div
                role="tablist"
                aria-label="Pestañas de detalle del cliente"
                className="flex items-center gap-1 border-b border-[var(--border-color)] overflow-x-auto no-scrollbar pt-2"
              >
                {tabs.map((tab) => {
                  const isSelected = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={isSelected}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:text-gold ${
                        isSelected
                          ? 'text-gold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {typeof tab.count === 'number' && (
                        <span
                          className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                            isSelected
                              ? 'bg-gold/20 text-gold'
                              : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}

                      {/* Línea indicadora de pestaña activa */}
                      {isSelected && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold rounded-full" />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* CONTENIDO DE LA PESTAÑA SELECCIONADA */}
              <div
                role="tabpanel"
                id={`panel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                className="pt-2 focus:outline-none"
              >
                {activeTab === 'overview' && (
                  <ClientOverview stats={client.stats} />
                )}
                {activeTab === 'appointments' && (
                  <ClientAppointments appointments={client.appointments} />
                )}
                {activeTab === 'loyalty' && (
                  <ClientLoyalty loyalty={client.loyalty} />
                )}
                {activeTab === 'raffles' && (
                  <ClientRaffles raffles={client.raffles} />
                )}
                {activeTab === 'reviews' && (
                  <ClientReviews reviews={client.reviews} />
                )}
              </div>
            </>
          )}
        </div>

        {/* PIE CON ACCIONES PRINCIPALES */}
        {client && user && (
          <div className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 sm:p-5 space-y-3">
            {/* Modal / Diálogo de confirmación para Bloquear / Desbloquear */}
            {confirmBlockOpen && (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 space-y-3 animate-in fade-in">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert size={18} className="text-red-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-red-300">
                      ¿Confirmar {isBlocked ? 'desbloqueo' : 'bloqueo'} de cuenta?
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {isBlocked
                        ? 'El cliente podrá volver a iniciar sesión y reservar citas.'
                        : 'El cliente no podrá iniciar sesión ni reservar citas.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmBlockOpen(false)}
                    disabled={isUpdatingStatus}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmToggleBlock}
                    disabled={isUpdatingStatus}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 transition disabled:opacity-50"
                  >
                    {isUpdatingStatus && (
                      <Loader2 size={13} className="animate-spin" />
                    )}
                    <span>
                      {isBlocked ? 'Confirmar desbloqueo' : 'Confirmar bloqueo'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
              {/* Botón Bloquear / Desbloquear */}
              <button
                type="button"
                onClick={() => setConfirmBlockOpen((prev) => !prev)}
                className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  isBlocked
                    ? 'border-green-500/40 bg-green-500/10 text-green-400 hover:bg-green-500/20'
                    : 'border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                }`}
              >
                {isBlocked ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                <span>{isBlocked ? 'Desbloquear cuenta' : 'Bloquear cuenta'}</span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Botón Agregar al sorteo */}
                <button
                  type="button"
                  onClick={handleAddToRoster}
                  disabled={inRoster || isAddingToRoster}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-gold/15 px-3.5 py-2 text-xs font-semibold text-gold transition hover:bg-gold/25 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={
                    inRoster
                      ? 'Ya se encuentra en la lista del sorteo'
                      : 'Agregar participante a la lista del sorteo mensual'
                  }
                >
                  {isAddingToRoster ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Ticket size={14} />
                  )}
                  <span>{inRoster ? 'En el sorteo' : 'Agregar al sorteo'}</span>
                </button>

                {/* Enlace a Tarjeta de fidelidad */}
                <Link
                  to="/fidelidad"
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-gold hover:border-gold transition"
                >
                  <ExternalLink size={13} />
                  <span>Ver tarjeta de fidelidad</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
