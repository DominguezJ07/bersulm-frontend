import { getApiErrorMessage } from '@/lib/apiError'
import { ProductImage } from '@/components/ProductImage'
import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Upload, Trash2, Sparkles, RotateCw } from 'lucide-react'
import toast from 'react-hot-toast'
import type { AdminLeagueProduct } from '@/types/league'
import { compressImage } from '@/lib/imageCompression'

const productSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio').max(100, 'Máximo 100 caracteres'),
  description: z.string().max(200, 'Máximo 200 caracteres').optional().default(''),
  price: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  points: z.coerce.number().min(1, 'Debe otorgar al menos 1 punto').max(1000, 'Máximo 1000 puntos'),
  order: z.coerce.number().default(0),
  isActive: z.boolean().default(true),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormModalProps {
  isOpen: boolean
  onClose: () => void
  product?: AdminLeagueProduct | null
  onSubmit: (formData: FormData) => Promise<unknown>
  isSubmitting: boolean
}

export function ProductFormModal({
  isOpen,
  onClose,
  product,
  onSubmit,
  isSubmitting,
}: ProductFormModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      points: 10,
      order: 0,
      isActive: true,
    },
  })

  const descriptionValue = watch('description') || ''

  const setPreviewUrl = (url: string | null) => {
    if (objectUrlRef.current && objectUrlRef.current.startsWith('blob:')) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    if (url && url.startsWith('blob:')) {
      objectUrlRef.current = url
    }
    setImagePreview(url)
  }

  // Limpiar blob URL al desmontar
  useEffect(() => {
    return () => {
      if (objectUrlRef.current && objectUrlRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      setIsOptimizing(false)
      if (product) {
        reset({
          name: product.name,
          description: product.description || '',
          price: product.price,
          points: product.points,
          order: product.order ?? 0,
          isActive: product.isActive !== false,
        })
        setPreviewUrl(product.imageUrl || null)
        setImageFile(null)
        setRemoveImage(false)
      } else {
        reset({
          name: '',
          description: '',
          price: 0,
          points: 10,
          order: 0,
          isActive: true,
        })
        setPreviewUrl(null)
        setImageFile(null)
        setRemoveImage(false)
      }
    } else {
      setPreviewUrl(null)
      setImageFile(null)
      setRemoveImage(false)
      setIsOptimizing(false)
    }
  }, [isOpen, product, reset])

  if (!isOpen) return null

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Solo se permiten archivos de imagen (JPEG, PNG, WEBP)')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('La imagen no puede pesar más de 10 MB')
      return
    }

    setIsOptimizing(true)
    try {
      const compressed = await compressImage(file, { maxSize: 1000, quality: 0.8 })

      if (compressed.size > 1.5 * 1024 * 1024) {
        toast.error('La imagen es demasiado grande, prueba con otra')
        return
      }

      setImageFile(compressed)
      setRemoveImage(false)
      const previewUrl = URL.createObjectURL(compressed)
      setPreviewUrl(previewUrl)
    } catch (err: unknown) {
      const msg = (err as Error)?.message || 'Error al procesar la imagen'
      toast.error(msg)
    } finally {
      setIsOptimizing(false)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setPreviewUrl(null)
    setRemoveImage(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFormSubmit = async (data: ProductFormData) => {
    const formData = new FormData()
    formData.append('name', data.name.trim())
    formData.append('description', data.description ? data.description.trim() : '')
    formData.append('price', String(data.price))
    formData.append('points', String(data.points))
    formData.append('order', String(data.order))
    formData.append('isActive', String(data.isActive))

    if (imageFile) {
      formData.append('image', imageFile)
    }

    if (product && removeImage && !imageFile) {
      formData.append('removeImage', 'true')
    }

    try {
      await onSubmit(formData)
      onClose()
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'Error al guardar producto')
      toast.error(msg)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="modal-viewport fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-3xl border border-gold/30 bg-[var(--bg-secondary)] p-6 sm:p-7 shadow-2xl space-y-6 my-auto max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold border border-gold/30">
              <Sparkles size={20} />
            </div>
            <div>
              <h2
                id="product-modal-title"
                className="text-lg font-bold text-[var(--text-primary)]"
              >
                {product ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Catálogo de la Liga Bersulm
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

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1.5">
              Nombre del producto *
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ej: Cera Modeladora Mate 100g"
              className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          {/* Descripción */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
                Descripción
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                {descriptionValue.length}/200
              </span>
            </div>
            <textarea
              rows={2}
              maxLength={200}
              {...register('description')}
              placeholder="Fijación fuerte y acabado natural sin brillo..."
              className="w-full resize-none rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-gold focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Precio y Puntos */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1.5">
                Precio (COP) *
              </label>
              <input
                type="number"
                min="0"
                step="500"
                {...register('price')}
                placeholder="45000"
                className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-red-400">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1.5">
                Puntos de Liga *
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                {...register('points')}
                placeholder="15"
                className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm font-bold text-[var(--gold-text)] focus:border-gold focus:outline-none"
              />
              {errors.points && (
                <p className="mt-1 text-xs text-red-400">{errors.points.message}</p>
              )}
            </div>
          </div>

          {/* Orden y Activo */}
          <div className="grid grid-cols-2 gap-3 items-center">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)] mb-1.5">
                Orden
              </label>
              <input
                type="number"
                min="0"
                {...register('order')}
                placeholder="0"
                className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-gold focus:outline-none"
              />
            </div>

            <div className="pt-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  {...register('isActive')}
                  className="h-4 w-4 rounded border-[var(--border-color)] text-gold focus:ring-gold"
                />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Producto activo
                </span>
              </label>
            </div>
          </div>

          {/* Imagen */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--gold-text)]">
                Imagen del producto
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">
                Imagen opcional · se optimiza automáticamente
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              disabled={isOptimizing}
              className="hidden"
            />

            {imagePreview ? (
              <div className="relative flex items-center gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)]">
                  <ProductImage src={imagePreview} alt="Vista previa" iconClassName="size-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {imageFile ? imageFile.name : 'Imagen actual'}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {imageFile
                      ? `Optimizada · ${Math.round(imageFile.size / 1024)} KB`
                      : 'Almacenada'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isOptimizing}
                    className="rounded-xl border border-[var(--border-color)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-gold hover:text-gold transition disabled:opacity-50"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={isOptimizing}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition disabled:opacity-50"
                    title="Quitar imagen"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isOptimizing}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] p-6 text-center hover:border-gold transition disabled:opacity-50"
              >
                {isOptimizing ? (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                      <RotateCw size={18} className="animate-spin text-gold" />
                    </div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Optimizando imagen...
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Redimensionando y comprimiendo a formato WebP
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                      <Upload size={18} />
                    </div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Haz clic para subir una imagen
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      JPG, PNG o WEBP hasta 10 MB
                    </p>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Botones */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting || isOptimizing}
              className="flex-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-primary)] py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:border-gold hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting || isOptimizing}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold py-3 text-sm font-bold text-on-accent transition hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isOptimizing ? (
                <span className="flex items-center gap-2">
                  <RotateCw size={15} className="animate-spin" />
                  <span>Optimizando imagen...</span>
                </span>
              ) : isSubmitting ? (
                <span>Guardando...</span>
              ) : (
                <span>{product ? 'Guardar cambios' : 'Crear producto'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
