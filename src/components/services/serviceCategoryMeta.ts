import { Brush, Palette, Scissors, Sparkles, type LucideIcon } from 'lucide-react'

export interface ServiceCategoryMeta {
  label: string
  Icon: LucideIcon
}

const CATEGORY_META: Record<string, ServiceCategoryMeta> = {
  corte: { label: 'Corte', Icon: Scissors },
  barba: { label: 'Barba', Icon: Brush },
  color: { label: 'Color', Icon: Palette },
  extra: { label: 'Extra', Icon: Sparkles },
}

export function getCategoryMeta(category?: string): ServiceCategoryMeta {
  return CATEGORY_META[category ?? ''] ?? { label: category || 'Servicio', Icon: Scissors }
}
