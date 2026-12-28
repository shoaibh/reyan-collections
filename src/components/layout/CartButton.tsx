'use client'

import React from 'react'

import { useCart } from '@/components/cart/CartProvider'

export function CartButton() {
  const { count, setOpen } = useCart()
  return (
    <button
      type="button"
      data-cart-button
      onClick={() => setOpen(true)}
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="relative flex size-11 items-center justify-center rounded-full bg-accent text-on-accent md:w-auto md:gap-2 md:px-5 md:font-bold"
    >
      <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
        <path d="M2 3h2l1.6 8h8l1.4-6H5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="7" cy="14.5" r="1.3" fill="currentColor" />
        <circle cx="12.5" cy="14.5" r="1.3" fill="currentColor" />
      </svg>
      <span className="hidden md:inline">Cart</span>
      <b
        aria-hidden="true"
        className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] leading-none font-extrabold text-ink md:static"
      >
        {count}
      </b>
    </button>
  )
}
