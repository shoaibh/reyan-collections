'use client'

import React from 'react'

import { useCart } from '@/components/cart/CartProvider'

const looks = {
  icon: 'size-11 text-2xl leading-none',
  button: 'min-h-12 px-6 text-base',
} as const

/** Adds one of a single-variant product and opens the cart. */
export function QuickAdd({
  productId,
  variantId,
  title,
  look,
  className = '',
}: {
  productId: number
  variantId: string
  title: string
  look: keyof typeof looks
  className?: string
}) {
  const cart = useCart()

  return (
    <button
      type="button"
      aria-label={look === 'icon' ? `Add ${title} to cart` : undefined}
      disabled={!cart.loaded}
      onClick={() => {
        cart.add({ productId, variantId, qty: 1 })
        cart.setOpen(true)
      }}
      className={`grid place-items-center rounded-2xl bg-accent font-bold text-on-accent transition-transform enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:opacity-60 ${looks[look]} ${className}`}
    >
      {look === 'icon' ? <span aria-hidden="true">+</span> : 'Add to cart'}
    </button>
  )
}
