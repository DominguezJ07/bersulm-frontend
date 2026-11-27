export interface CompressImageOptions {
  maxSize?: number
  quality?: number
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function compressImage(
  file: File,
  { maxSize = 1000, quality = 0.8 }: CompressImageOptions = {}
): Promise<File> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Formato no permitido. Usa JPG, PNG o WebP')
  }

  // Cargar imagen con createImageBitmap o fallback a HTMLImageElement
  let width = 0
  let height = 0
  let source: CanvasImageSource | null = null
  let cleanup: (() => void) | undefined

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      width = bitmap.width
      height = bitmap.height
      source = bitmap
      cleanup = () => bitmap.close?.()
    } catch {
      // Fallback a HTMLImageElement
    }
  }

  if (!source) {
    const loaded = await new Promise<{
      width: number
      height: number
      source: CanvasImageSource
      cleanup: () => void
    }>((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        resolve({
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          source: img,
          cleanup: () => URL.revokeObjectURL(url),
        })
      }
      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('No se pudo cargar la imagen'))
      }
      img.src = url
    })

    width = loaded.width
    height = loaded.height
    source = loaded.source
    cleanup = loaded.cleanup
  }

  // Redimensionar manteniendo proporción: lado mayor ≤ maxSize (sin agrandar)
  let targetWidth = width
  let targetHeight = height
  const maxDim = Math.max(width, height)

  if (maxDim > maxSize && maxDim > 0) {
    const scale = maxSize / maxDim
    targetWidth = Math.round(width * scale)
    targetHeight = Math.round(height * scale)
  }

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    cleanup?.()
    return file
  }

  ctx.drawImage(source, 0, 0, targetWidth, targetHeight)
  cleanup?.()

  // canvas.toBlob en 'image/webp' con quality; si falla o no es webp → 'image/jpeg'
  const toBlob = (c: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> =>
    new Promise((resolve) => c.toBlob(resolve, type, q))

  let blob = await toBlob(canvas, 'image/webp', quality)
  let mimeType = 'image/webp'
  let ext = 'webp'

  if (!blob || blob.type !== 'image/webp') {
    blob = await toBlob(canvas, 'image/jpeg', quality)
    mimeType = 'image/jpeg'
    ext = 'jpg'
  }

  if (!blob) {
    return file
  }

  // Si el resultado pesa más que el original, devolver el original
  if (blob.size >= file.size) {
    return file
  }

  const baseName = file.name.replace(/\.[^/.]+$/, '') || 'producto'
  return new File([blob], `${baseName}.${ext}`, { type: mimeType })
}

