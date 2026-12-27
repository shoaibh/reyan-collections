import { describe, it, expect } from 'vitest'
import { showComparison, isComparisonStale, quickAddVariant } from '@/lib/commerce/product'
import type { Product } from '@/payload-types'

describe('showComparison', () => {
  it('is true when compareAt is higher', () => {
    expect(showComparison({ price: 449, compareAt: { price: 549 } })).toBe(true)
  })
  it('is false when equal', () => {
    expect(showComparison({ price: 449, compareAt: { price: 449 } })).toBe(false)
  })
  it('is false when compareAt is null', () => {
    expect(showComparison({ price: 449, compareAt: null })).toBe(false)
  })
})

describe('isComparisonStale', () => {
  it('is true after 30 days', () => {
    expect(isComparisonStale('2026-09-01', new Date('2026-10-26'))).toBe(true)
  })
  it('is false within 30 days', () => {
    expect(isComparisonStale('2026-10-10', new Date('2026-10-26'))).toBe(false)
  })
})

describe('quickAddVariant', () => {
  const product = (...variants: { id?: string; stock: number }[]) => ({ variants }) as unknown as Product

  it('is the id of the only variant when it has stock', () => {
    expect(quickAddVariant(product({ id: 'a', stock: 1 }))).toBe('a')
  })
  it('is null when the only variant is sold out', () => {
    expect(quickAddVariant(product({ id: 'a', stock: 0 }))).toBeNull()
  })
  it('is null when there are several variants', () => {
    expect(quickAddVariant(product({ id: 'a', stock: 1 }, { id: 'b', stock: 1 }))).toBeNull()
  })
  it('is null when the variant has no id', () => {
    expect(quickAddVariant(product({ stock: 1 }))).toBeNull()
  })
})
