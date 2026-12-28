import type { Product } from '@/payload-types'

export function showComparison(p: {
  price: number
  compareAt?: { price?: number | null } | null
}): boolean {
  const compare = p.compareAt?.price
  return typeof compare === 'number' && compare > p.price
}

export function isComparisonStale(checkedOn: string | Date, now: Date, days = 30): boolean {
  const checked = new Date(checkedOn).getTime()
  return now.getTime() - checked > days * 24 * 60 * 60 * 1000
}

/** The variant a card can add without asking: the only one, and in stock. */
export function quickAddVariant(product: Product): string | null {
  const [only, ...others] = product.variants
  if (!only?.id || others.length > 0 || only.stock <= 0) return null
  return only.id
}
