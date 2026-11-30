import { getApiErrorMessage } from '@/lib/apiError'
import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  Award,
  Crown,
  Scissors,
  Star,
  Plus,
  X,
  Upload,
  Link as LinkIcon,
  ImageOff,
} from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { useServices } from '@/hooks/useServices'
import { useGallery } from '@/hooks/useGallery'
import { galleryService } from '@/services/gallery.service'
import { useApprovedReviews } from '@/hooks/useReviews'
import { useLoyaltyCard } from '@/hooks/useLoyalty'
import { useCurrentRaffle } from '@/hooks/useCurrentRaffle'
import { useSeasonTheme } from '@/context/SeasonThemeContext'
import { leagueService } from '@/services/league.service'
import { ROUTES } from '@/constants/routes'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import type { Service, GalleryItem } from '@/types'
import {
  HeroSection,
  TrustBar,
  HowItWorks,
  FeaturedServices,
  LoyaltyBanner,
  RaffleTeaser,
  LeagueTeaser,
  GallerySection,
  TestimonialsSection,
  FaqSection,
  FinalCta,
} from './sections'

const galleryImages = [
  { url: 'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&q=80', category: 'cortes', label: 'Fade Clásico' },
  { url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=80', category: 'barba', label: 'Barba Perfilada' },
  { url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&q=80', category: 'cortes', label: 'Corte Moderno' },
  { url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&q=80', category: 'barba', label: 'Barba Completa' },
  { url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80', category: 'cortes', label: 'Estilo Premium' },
  { url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&q=80', category: 'barba', label: 'Diseño de Barba' },
]

const faqs = [
  { q: '¿Necesito reserva?', a: 'Recomendamos reservar para asegurar tu horario preferido, aunque aceptamos walk-ins cuando hay disponibilidad.' },
  { q: '¿Qué productos usan?', a: 'Usamos marcas premium profesionales para lograr resultados duraderos y confort en la piel.' },
  { q: '¿Cuánto dura un corte?', a: 'Un corte estándar toma entre 25 y 45 minutos según el servicio y estilo elegido.' },
]

interface GalleryManagerInlineProps {
  onClose: () => void
  onAdd: () => void
}

function GalleryManagerInline({
  onClose, onAdd
}: GalleryManagerInlineProps) {
  const queryClient = useQueryClient()
  const [deletingId, setDeletingId] =
    useState<string | null>(null)
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})
  const [editingItem, setEditingItem] = useState<{
    _id: string
    title: string
    category: string
  } | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editCategory, setEditCategory] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['gallery', 'manage'],
    staleTime: 0,
    refetchOnMount: 'always',
    queryFn: async () => {
      const res = await galleryService.getGallery()
      const payload = res?.data ?? res
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.data)
        ? payload.data
        : []
      return list
    },
  })

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar esta foto?')) return
    setDeletingId(id)
    try {
      await api.delete(`/gallery/${id}`)
      toast.success('Foto eliminada')
      await queryClient.invalidateQueries({ queryKey: ['gallery'] })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Error al eliminar'))
    } finally {
      setDeletingId(null)
    }
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setEditTitle(item.title)
    setEditCategory(item.category)
  }

  const handleSaveEdit = async () => {
    if (!editingItem) return
    setIsSaving(true)
    try {
      await api.put(`/gallery/${editingItem._id}`, {
        title: editTitle,
        category: editCategory,
      })
      toast.success('Foto actualizada')
      setEditingItem(null)
      await queryClient.invalidateQueries({ queryKey: ['gallery'] })
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Error al actualizar'))
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-3">
        {[1,2,3,4].map(i => (
          <div key={i} className="animate-pulse h-24
            rounded-xl bg-[var(--bg-tertiary)]" />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-[var(--text-muted)]">
          No hay fotos subidas aún.
        </p>
        <button
          onClick={onAdd}
          className="mt-4 rounded-full bg-gold px-5 py-2.5
            text-sm font-semibold text-on-accent
            transition hover:brightness-110"
        >
          Añadir primera foto
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center
        justify-between">
        <p className="text-sm text-[var(--text-secondary)]">
          {items.length} foto{items.length !== 1 ? 's' : ''}
          {' '}subidas
        </p>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 rounded-full
            bg-gold px-4 py-2 text-xs font-semibold
            text-on-accent transition
            hover:brightness-110"
        >
          <Plus size={13} />
          Añadir foto
        </button>
      </div>

      <div className="grid min-w-0 grid-cols-3 gap-2 sm:block sm:space-y-3">
        {items.map((item: any) => (
          <div key={item._id} className={editingItem?._id === item._id ? 'min-w-0 max-sm:col-span-3' : 'min-w-0'}>
            {editingItem?._id === item._id ? (
              /* Modo edición */
              <div className="rounded-2xl border
                border-gold/30 bg-[var(--bg-card)] p-4">
                <div className="mb-3 h-24 overflow-hidden rounded-xl">
                  {imageErrors[item._id] || !item.imageUrl ? (
                    <div className="flex h-full w-full items-center justify-center rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                      <ImageOff size={24} />
                    </div>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full max-w-full rounded-xl object-cover bg-[var(--bg-tertiary)]"
                      onError={() =>
                        setImageErrors((prev) => ({ ...prev, [item._id]: true }))}
                    />
                  )}
                </div>
                <div className="space-y-3">
                  <input
                    value={editTitle}
                    onChange={(e) =>
                      setEditTitle(e.target.value)}
                    className="w-full rounded-xl border
                      border-[var(--border-color)]
                      bg-[var(--bg-secondary)] px-3 py-2
                      text-sm text-[var(--text-primary)]
                      outline-none focus:border-gold"
                    placeholder="Título"
                  />
                  <select
                    value={editCategory}
                    onChange={(e) =>
                      setEditCategory(e.target.value)}
                    className="w-full rounded-xl border
                      border-[var(--border-color)]
                      bg-[var(--bg-secondary)] px-3 py-2
                      text-sm text-[var(--text-primary)]
                      outline-none focus:border-gold"
                  >
                    <option value="cortes">Cortes</option>
                    <option value="barba">Barba</option>
                    <option value="cejas">Cejas</option>
                    <option value="todos">General</option>
                  </select>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingItem(null)}
                      className="flex-1 rounded-xl border
                        border-[var(--border-color)]
                        bg-[var(--bg-secondary)] py-2
                        text-xs font-semibold
                        text-[var(--text-secondary)]
                        transition hover:border-gold"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      disabled={isSaving}
                      className="flex-1 rounded-xl bg-gold
                        py-2 text-xs font-semibold
                        text-on-accent transition
                        hover:brightness-110
                        disabled:opacity-60"
                    >
                      {isSaving ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Modo vista */
              <div className="flex min-w-0 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3
                rounded-2xl border border-[var(--border-color)]
                bg-[var(--bg-card)] p-2 sm:p-3 transition
                hover:border-gold/30">
                <div className="aspect-square w-full shrink-0 overflow-hidden sm:h-24 sm:w-24 rounded-xl bg-[var(--bg-tertiary)]">
                  {imageErrors[item._id] || !item.imageUrl ? (
                    <div className="flex h-full w-full items-center justify-center rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                      <ImageOff size={24} />
                    </div>
                  ) : (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full max-w-full rounded-xl object-cover bg-[var(--bg-tertiary)]"
                      onError={() =>
                        setImageErrors((prev) => ({ ...prev, [item._id]: true }))}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="line-clamp-2 wrap-anywhere text-[13px] sm:line-clamp-1 sm:text-sm
                    font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="text-xs
                    text-[var(--text-muted)] capitalize">
                    {item.category === 'todos'
                      ? 'General' : item.category}
                  </p>
                </div>
                <div className="flex min-w-0 flex-wrap gap-1 sm:shrink-0 sm:gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex h-8 w-8 items-center
                      justify-center rounded-lg
                      border border-[var(--border-color)]
                      text-[var(--text-secondary)]
                      transition hover:border-gold
                      hover:text-gold"
                    title="Editar"
                  >
                    <svg width="13" height="13"
                      viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    disabled={deletingId === item._id}
                    className="flex h-8 w-8 items-center
                      justify-center rounded-lg
                      bg-red-500/10 text-red-400
                      transition hover:bg-red-500/20
                      disabled:opacity-50"
                    title="Eliminar"
                  >
                    {deletingId === item._id ? (
                      <span className="h-3 w-3
                        animate-spin rounded-full border-2
                        border-t-red-400
                        border-red-400/30" />
                    ) : (
                      <svg width="13" height="13"
                        viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6"/>
                        <path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/>
                        <path d="M10,11v6M14,11v6"/>
                        <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { theme } = useSeasonTheme()

  const [faqOpen, setFaqOpen] = useState<number | null>(null)
  const [galleryFilter, setGalleryFilter] = useState('todos')
  const [showManageGallery, setShowManageGallery] =
    useState(false)

  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const queryClient = useQueryClient()

  const [showGalleryModal, setShowGalleryModal] = useState(false)
  const [uploadMode, setUploadMode] =
    useState<'file' | 'url'>('file')
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null)
  const [filePreview, setFilePreview] =
    useState<string | null>(null)
  const [urlInput, setUrlInput] = useState('')
  const [galleryTitle, setGalleryTitle] = useState('')
  const [galleryCategory, setGalleryCategory] =
    useState<'cortes' | 'barba' | 'cejas' | 'todos'>('cortes')
  const [isUploading, setIsUploading] = useState(false)
  const galleryFileRef = useRef<HTMLInputElement>(null)

  const { data: services, isLoading: servicesLoading } = useServices()

  const { data: galleryData, isLoading: galleryLoading } = useGallery()
  const { data: loyaltyCard } = useLoyaltyCard()
  const { data: raffleData } = useCurrentRaffle()
  const { data: leagueData } = useQuery({
    queryKey: ['league', 'current'],
    queryFn: leagueService.getCurrent,
    staleTime: 60 * 1000,
  })

  const { data: reviewsData } = useApprovedReviews(6)

  const reviews = (reviewsData as any)?.data?.reviews
    ?? (reviewsData as any)?.reviews
    ?? []

  const galleryPayload = (galleryData as any)?.data ?? galleryData
  const rawGalleryItems: GalleryItem[] = Array.isArray(galleryPayload)
    ? galleryPayload
    : Array.isArray(galleryPayload?.items)
    ? galleryPayload.items
    : Array.isArray(galleryPayload?.data)
    ? galleryPayload.data
    : []
  const dbGalleryItems = rawGalleryItems.map((item) => ({
    id: item._id,
    url: item.imageUrl,
    label: item.title || '',
    category: item.category || 'todos',
  }))
  const MIN_GALLERY_ITEMS = 6
  const fillers = galleryImages
    .slice(0, Math.max(0, MIN_GALLERY_ITEMS - dbGalleryItems.length))
    .map((img, i) => ({ ...img, id: `demo-${i}` }))
  const galleryItems = [...dbGalleryItems, ...fillers]

  const activeServices: Service[] = (services ?? [])
    .filter((s) => (s as Service & { isActive?: boolean }).isActive !== false)
    .slice(0, 3)

  const reviewsPayload = (reviewsData as any)?.data ?? reviewsData
  const avgRating: number | null =
    typeof reviewsPayload?.avgRating === 'number' && reviewsPayload.avgRating > 0
      ? reviewsPayload.avgRating
      : null
  const trustItems = [
    { value: '5+', label: 'Años de experiencia', icon: Award },
    {
      value: String((services ?? []).filter((s) => s.isActive !== false).length),
      label: 'Servicios disponibles',
      icon: Scissors,
    },
    avgRating
      ? {
          value: avgRating.toFixed(1),
          label: 'Valoración real de clientes',
          icon: Star,
        }
      : { value: 'VIP', label: 'Atención personalizada', icon: Crown },
  ]

  const handleGalleryFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 3 * 1024 * 1024) {
      toast.error('La imagen no puede superar 3MB')
      return
    }
    setSelectedFile(file)
    const reader = new FileReader()
    reader.onload = (ev) =>
      setFilePreview(ev.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleGallerySubmit = async () => {
    if (!galleryTitle.trim()) {
      toast.error('Ingresa un título para la foto')
      return
    }
    if (uploadMode === 'file' && !selectedFile) {
      toast.error('Selecciona una imagen')
      return
    }
    if (uploadMode === 'url' && !urlInput.trim()) {
      toast.error('Ingresa una URL de imagen')
      return
    }
    setIsUploading(true)
    try {
      if (uploadMode === 'file' && selectedFile) {
        const base64 = await new Promise<string>(
          (resolve, reject) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              const result = e.target?.result as string
              resolve(result.split(',')[1])
            }
            reader.onerror = reject
            reader.readAsDataURL(selectedFile)
          }
        )
        await api.post('/gallery', {
          imageBase64: base64,
          mimeType: selectedFile.type,
          title: galleryTitle.trim(),
          category: galleryCategory,
          isActive: true,
          order: 0,
        })
      } else {
        await api.post('/gallery', {
          imageUrl: urlInput.trim(),
          title: galleryTitle.trim(),
          category: galleryCategory,
          isActive: true,
          order: 0,
        })
      }
      toast.success('Foto añadida a la galería')
      setShowGalleryModal(false)
      setSelectedFile(null)
      setFilePreview(null)
      setUrlInput('')
      setGalleryTitle('')
      setGalleryCategory('cortes')
      await queryClient.invalidateQueries({ queryKey: ['gallery'] })
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Error al añadir la foto')
      toast.error(msg)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>BERSULM | Barbería Premium</title>
        <meta name="description" content="Lo sublime va en el corazón del estilo masculino. Cortes, barba y tratamientos premium en un ambiente exclusivo." />
      </Helmet>
      <main className="bg-[var(--bg-primary)] text-[var(--text-primary)]">

      {/* Modal añadir foto galería — solo admin */}
      {showGalleryModal && (
        <div
          className="modal-viewport fixed inset-0 z-50 flex items-center
            justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={(e) =>
            e.target === e.currentTarget &&
            setShowGalleryModal(false)}
        >
          <div className="w-full max-w-md rounded-[24px]
            border border-gold/20 bg-[var(--bg-secondary)]
            p-8 shadow-2xl max-h-[90dvh] overflow-y-auto">

            <div className="mb-6 flex items-center
              justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em]
                  text-gold">Galería</p>
                <h2 className="mt-1 text-xl font-semibold
                  text-[var(--text-primary)]">
                  Añadir foto
                </h2>
              </div>
              <button
                onClick={() => setShowGalleryModal(false)}
                className="flex h-9 w-9 items-center
                  justify-center rounded-full border
                  border-[var(--border-color)]
                  text-[var(--text-secondary)] transition
                  hover:border-gold hover:text-gold"
              >
                <X size={18} />
              </button>
            </div>

            {/* Selector modo */}
            <div className="mb-4 flex gap-2">
              <button
                type="button"
                onClick={() => setUploadMode('file')}
                className={`flex items-center gap-2
                  rounded-full px-4 py-2 text-sm
                  font-semibold transition ${
                    uploadMode === 'file'
                      ? 'bg-gold text-on-accent'
                      : 'border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold'
                  }`}
              >
                <Upload size={14} />
                Mi equipo
              </button>
              <button
                type="button"
                onClick={() => setUploadMode('url')}
                className={`flex items-center gap-2
                  rounded-full px-4 py-2 text-sm
                  font-semibold transition ${
                    uploadMode === 'url'
                      ? 'bg-gold text-on-accent'
                      : 'border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-gold'
                  }`}
              >
                <LinkIcon size={14} />
                URL externa
              </button>
            </div>

            <div className="space-y-4">
              {/* Upload archivo */}
              {uploadMode === 'file' && (
                <div>
                  <input
                    ref={galleryFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleGalleryFileChange}
                  />
                  {!filePreview ? (
                    <button
                      type="button"
                      onClick={() =>
                        galleryFileRef.current?.click()}
                      className="flex w-full flex-col
                        items-center justify-center gap-3
                        rounded-xl border-2 border-dashed
                        border-[var(--border-color)]
                        bg-[var(--bg-card)] py-8 text-sm
                        text-[var(--text-muted)] transition
                        hover:border-gold hover:text-gold"
                    >
                      <Upload size={28} />
                      <span>
                        Click para seleccionar imagen
                      </span>
                      <span className="text-xs">
                        JPG, PNG o WebP · Máx. 3MB
                      </span>
                    </button>
                  ) : (
                    <div className="relative">
                      <div className="h-48 overflow-hidden
                        rounded-xl border
                        border-[var(--border-color)]">
                        <img
                          src={filePreview}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null)
                          setFilePreview(null)
                          if (galleryFileRef.current)
                            galleryFileRef.current.value = ''
                        }}
                        className="absolute right-2 top-2
                          flex h-8 w-8 items-center
                          justify-center rounded-full
                          bg-black/60 text-[var(--text-primary)]
                          hover:bg-black/80"
                      >
                        <X size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          galleryFileRef.current?.click()}
                        className="mt-2 w-full rounded-xl
                          border border-[var(--border-color)]
                          bg-[var(--bg-card)] py-2 text-xs
                          text-[var(--text-secondary)]
                          transition hover:border-gold
                          hover:text-gold"
                      >
                        Cambiar imagen
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* URL externa */}
              {uploadMode === 'url' && (
                <div>
                  <label className="mb-1.5 block text-sm
                    font-medium text-[var(--text-primary)]">
                    URL de la imagen
                  </label>
                  <input
                    value={urlInput}
                    onChange={(e) =>
                      setUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/... (no Google)"
                    className="w-full rounded-xl border
                      border-[var(--border-color)]
                      bg-[var(--bg-card)] px-4 py-3 text-sm
                      text-[var(--text-primary)]
                      placeholder:text-[var(--text-muted)]
                      outline-none transition
                      focus:border-gold"
                  />
                  {urlInput && (
                    <div className="mt-3 h-36 overflow-hidden
                      rounded-xl border
                      border-[var(--border-color)]">
                      <img
                        src={urlInput}
                        alt="Preview"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement)
                            .style.display = 'none'
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Título */}
              <div>
                <label className="mb-1.5 block text-sm
                  font-medium text-[var(--text-primary)]">
                  Título
                </label>
                <input
                  value={galleryTitle}
                  onChange={(e) =>
                    setGalleryTitle(e.target.value)}
                  placeholder="Fade Clásico"
                  className="w-full rounded-xl border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)] px-4 py-3 text-sm
                    text-[var(--text-primary)]
                    placeholder:text-[var(--text-muted)]
                    outline-none transition focus:border-gold"
                />
              </div>

              {/* Categoría */}
              <div>
                <label className="mb-1.5 block text-sm
                  font-medium text-[var(--text-primary)]">
                  Categoría
                </label>
                <select
                  value={galleryCategory}
                  onChange={(e) =>
                    setGalleryCategory(
                      e.target.value as
                        'cortes' | 'barba' | 'cejas' | 'todos'
                    )}
                  className="w-full rounded-xl border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)] px-4 py-3 text-sm
                    text-[var(--text-primary)] outline-none
                    transition focus:border-gold"
                >
                  <option value="cortes">Cortes</option>
                  <option value="barba">Barba</option>
                  <option value="cejas">Cejas</option>
                  <option value="todos">General</option>
                </select>
              </div>

              {/* Botones */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGalleryModal(false)}
                  className="flex-1 rounded-xl border
                    border-[var(--border-color)]
                    bg-[var(--bg-card)] py-3 text-sm
                    font-semibold text-[var(--text-secondary)]
                    transition hover:border-gold
                    hover:text-[var(--text-primary)]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleGallerySubmit}
                  disabled={isUploading}
                  className="flex-1 rounded-xl bg-gold py-3
                    text-sm font-semibold text-on-accent
                    transition hover:brightness-110
                    disabled:opacity-60
                    disabled:cursor-not-allowed"
                >
                  {isUploading ? (
                    <span className="flex items-center
                      justify-center gap-2">
                      <span className="h-4 w-4 animate-spin
                        rounded-full border-2
                        border-t-on-accent
                        border-on-accent/30" />
                      Subiendo...
                    </span>
                  ) : 'Añadir foto'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal gestionar galería — solo admin */}
      {showManageGallery && (
        <div
          className="modal-viewport fixed inset-0 z-50 flex items-center
            justify-center bg-black/70 backdrop-blur-sm px-4"
          onClick={(e) =>
            e.target === e.currentTarget &&
            setShowManageGallery(false)}
        >
          <div className="w-full max-w-2xl rounded-[24px]
            border border-gold/20 bg-[var(--bg-secondary)]
            p-3 shadow-2xl max-h-[85dvh] sm:p-8 overflow-y-auto">

            <div className="mb-6 flex items-center
              justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em]
                  text-gold">Admin</p>
                <h2 className="mt-1 text-xl font-semibold
                  text-[var(--text-primary)]">
                  Gestionar galería
                </h2>
              </div>
              <button
                onClick={() => setShowManageGallery(false)}
                className="flex h-9 w-9 items-center
                  justify-center rounded-full border
                  border-[var(--border-color)]
                  text-[var(--text-secondary)] transition
                  hover:border-gold hover:text-gold"
              >
                <X size={18} />
              </button>
            </div>

            <GalleryManagerInline
              onClose={() => setShowManageGallery(false)}
              onAdd={() => {
                setShowManageGallery(false)
                setShowGalleryModal(true)
              }}
            />
          </div>
        </div>
      )}

      <HeroSection
        rating={avgRating}
        onBook={() => navigate(ROUTES.RESERVAS)}
        onSeeServices={() =>
          document
            .querySelector('#servicios-section')
            ?.scrollIntoView({ behavior: 'smooth' })
        }
        eyebrow={theme?.decor?.heroEyebrow}
        imageUrl={theme?.decor?.heroImageUrl}
      />
      <TrustBar items={trustItems} />
      <HowItWorks />
      <FeaturedServices
        services={activeServices}
        isLoading={servicesLoading}
        onSeeAll={() => navigate(ROUTES.SERVICES)}
      />

      <LoyaltyBanner
        visits={user && user.role !== 'admin' ? (loyaltyCard?.visits ?? 0) : null}
        isLoggedIn={Boolean(user)}
        onCta={() => navigate(user ? ROUTES.LOYALTY : ROUTES.REGISTER)}
      />

      <LeagueTeaser
        current={leagueData}
        isLoggedIn={Boolean(user)}
      />

      {raffleData?.prize?.name && (
        <RaffleTeaser
          prizeName={raffleData.prize.name}
          prizeImage={raffleData.prize.images?.[0]}
          countdown={raffleData.countdown ?? 0}
          onCta={() => navigate(ROUTES.SORTEO)}
        />
      )}

      <GallerySection
        items={galleryItems}
        isLoading={galleryLoading}
        filter={galleryFilter}
        onFilterChange={setGalleryFilter}
        isAdmin={isAdmin}
        onAddPhoto={() => setShowGalleryModal(true)}
        onManage={() => setShowManageGallery(true)}
      />

      <TestimonialsSection
        reviews={reviews}
        avgRating={avgRating}
        onBook={() => navigate(ROUTES.RESERVAS)}
      />

      <FaqSection
        faqs={faqs}
        openIndex={faqOpen}
        onToggle={(i) => setFaqOpen(faqOpen === i ? null : i)}
      />

      <FinalCta onBook={() => navigate(ROUTES.RESERVAS)} />
    </main>
    </>
  )
}
