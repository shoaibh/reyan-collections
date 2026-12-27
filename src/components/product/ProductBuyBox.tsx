'use client'

import React, { useMemo, useState } from 'react'

import { useCart } from '@/components/cart/CartProvider'
import { DeliveryCheck } from '@/components/product/DeliveryCheck'
import { Gallery, type GalleryImage } from '@/components/product/Gallery'
import { QtyStepper } from '@/components/product/QtyStepper'
import { StockState, useLiveStock } from '@/components/product/StockState'
import { VariantPicker, type VariantOption } from '@/components/product/VariantPicker'
import { formatINR } from '@/lib/format'
import { buildWhatsAppLink } from '@/lib/whatsapp'

export type BuyBoxVariant = VariantOption & { stock: number; images: GalleryImage[] }

export function ProductBuyBox({
  productId,
  title,
  price,
  variants,
  productImages,
  maxPerOrder,
  weightGrams,
  codAllowed,
  whatsappNumber,
  header,
}: {
  productId: number
  title: string
  price: number
  variants: BuyBoxVariant[]
  productImages: GalleryImage[]
  maxPerOrder: number
  weightGrams: number
  codAllowed: boolean
  whatsappNumber?: string | null
  /** Server-rendered title, price and badges, shown above the controls */
  header: React.ReactNode
}) {
  const cart = useCart()
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? '')
  const [wanted, setWanted] = useState(1)

  const serverStock = useMemo(() => Object.fromEntries(variants.map((v) => [v.id, v.stock])), [variants])
  const stock = useLiveStock(productId, serverStock)

  const selected = variants.find((v) => v.id === selectedId) ?? variants[0]
  if (!selected) return null

  const available = stock[selected.id] ?? 0
  const outOfStock = available <= 0
  const max = Math.max(0, Math.min(available, maxPerOrder))
  const qty = Math.max(1, Math.min(wanted, max))

  // The selected variant's images come first, then the product's own (without repeats)
  const gallery = [...selected.images, ...productImages].filter(
    (img, i, all) => all.findIndex((o) => o.src === img.src) === i,
  )

  const askLabel = `${title}${variants.length > 1 ? ` (${selected.name})` : ''}`

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-12">
      <Gallery key={selected.id} images={gallery} />
      <div className="flex min-w-0 flex-col gap-5 md:glass-lite md:self-start md:rounded-card md:p-8">
        {header}
        <VariantPicker variants={variants} selectedId={selected.id} onSelect={setSelectedId} />
        <StockState stock={available} />
        {!outOfStock && <QtyStepper value={qty} max={max} onChange={setWanted} disabled={!cart.loaded} />}
        {/* Phones: sticks to the bottom; the right padding leaves room for the floating WhatsApp button */}
        <div className="sticky bottom-0 z-30 -mx-4 flex items-center gap-3 border-t border-line bg-white/95 pt-3 pr-[86px] pb-[calc(0.75rem+env(safe-area-inset-bottom))] pl-4 md:static md:z-auto md:mx-0 md:border-0 md:bg-transparent md:p-0">
          <b className="text-xl font-extrabold md:hidden">{formatINR(price)}</b>
          <button
            type="button"
            disabled={outOfStock || !cart.loaded}
            onClick={() => {
              cart.add({ productId, variantId: selected.id, qty })
              cart.setOpen(true)
            }}
            className="min-h-12 flex-1 rounded-2xl bg-accent px-4 text-base font-bold text-on-accent transition-transform enabled:hover:-translate-y-0.5 enabled:active:scale-[0.98] disabled:border disabled:border-line disabled:bg-white disabled:text-softer md:min-h-14 md:text-lg"
          >
            Add to cart
          </button>
        </div>
        {outOfStock && whatsappNumber && (
          <a
            href={buildWhatsAppLink(whatsappNumber, `Hi Reyan Collections, is ${askLabel} coming back in stock?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center rounded-2xl border border-field bg-white px-6 text-base font-bold text-ink"
          >
            Ask on WhatsApp
          </a>
        )}
        <DeliveryCheck weightGrams={weightGrams} codAllowed={codAllowed} />
      </div>
    </div>
  )
}
