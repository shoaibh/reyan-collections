import type { Metadata } from 'next'
import React from 'react'

import { CartContents } from '@/components/cart/CartContents'

export const metadata: Metadata = { title: 'Your cart' }

export default function CartPage() {
  return (
    <section className="mx-auto max-w-[640px] px-4 py-6 md:py-10">
      <h1 className="text-[26px] font-display font-extrabold tracking-[-0.03em] break-words md:text-4xl">Your cart</h1>
      <div className="glass-lite mt-4 rounded-card">
        <CartContents active />
      </div>
    </section>
  )
}
