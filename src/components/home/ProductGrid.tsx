import Link from 'next/link'
import React from 'react'

import { ProductCard } from '@/components/product/ProductCard'
import type { Product } from '@/payload-types'

export function ProductGrid({
  title,
  products,
  total,
}: {
  title: string
  products: Product[]
  total: number
}) {
  if (products.length === 0) return null
  return (
    <section aria-labelledby="fav-h" className="mx-auto max-w-[1280px] px-4 pt-14 md:px-12 md:pt-20">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 md:mb-8">
        <h2 id="fav-h" className="font-display text-[26px] leading-tight font-extrabold tracking-[-0.03em] md:text-[40px]">
          {title}
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold whitespace-nowrap underline underline-offset-4 md:text-base"
        >
          See all {total} →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}
