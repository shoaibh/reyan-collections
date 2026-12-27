import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { QuickAdd } from '@/components/product/QuickAdd'
import { Sticker } from '@/components/product/Sticker'
import { formatINR } from '@/lib/format'
import { resolveImage } from '@/lib/media'
import { quickAddVariant, showComparison } from '@/lib/commerce/product'
import type { Product } from '@/payload-types'

const badgeLabel = { bestseller: 'Bestseller!', new: 'New!', limited: 'Limited' } as const
const marketplaceLabel = { amazon: 'Amazon', flipkart: 'Flipkart', meesho: 'Meesho' } as const

export function ProductCard({ product }: { product: Product }) {
  const image = resolveImage(product.images?.[0], 'card', product.title)
  const compare = showComparison(product) ? product.compareAt : null
  const saving = compare?.price ? compare.price - product.price : 0
  const badge = product.badge && product.badge !== 'none' ? badgeLabel[product.badge] : null
  const soldOut = product.variants.length > 0 && product.variants.every((v) => v.stock <= 0)

  const variantId = quickAddVariant(product)

  return (
    <div className="group relative">
      <Link href={`/p/${product.slug}`} className="block h-full rounded-card">
        <article data-testid="product-card" className="glass-lite flex h-full flex-col rounded-card p-2 md:p-3">
          <div className="relative isolate aspect-square overflow-hidden rounded-[20px] bg-linear-to-b from-white to-base">
            {image && (
              // multiply lets a photo's white background take the tone behind it
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
              />
            )}
            <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
              {saving > 0 && <Sticker>Save {formatINR(saving)}</Sticker>}
              {badge && <Sticker>{badge}</Sticker>}
            </div>
            {soldOut && (
              <span className="absolute inset-x-2 bottom-2 rounded-full bg-ink py-1 text-center text-xs font-bold text-white">
                Out of stock
              </span>
            )}
          </div>
          <h3 className="mx-1 mt-2.5 mb-1 text-sm leading-snug font-semibold break-words md:text-base">{product.title}</h3>
          {/* pr-12 keeps the price clear of the quick-add button */}
          <div className="mx-1 mt-auto flex min-h-11 items-end justify-between gap-2">
            <div className={`flex min-w-0 flex-wrap items-baseline gap-x-2 ${variantId ? 'pr-12' : ''}`}>
              <b className="text-lg font-extrabold md:text-xl">{formatINR(product.price)}</b>
              {compare?.price && (
                <s className="text-[11px] text-softer md:text-[13px]">
                  {formatINR(compare.price)} on {compare.marketplace ? marketplaceLabel[compare.marketplace] : 'Amazon'}
                </s>
              )}
            </div>
            {!variantId && <span className="shrink-0 py-1 text-[13px] font-bold underline">View</span>}
          </div>
        </article>
      </Link>
      {variantId && (
        <QuickAdd
          productId={product.id}
          variantId={variantId}
          title={product.title}
          look="icon"
          className="absolute right-2.5 bottom-2.5 md:right-3.5 md:bottom-3.5"
        />
      )}
    </div>
  )
}
