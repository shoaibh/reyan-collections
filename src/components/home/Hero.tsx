import React from 'react'

import { FestivalEffect } from '@/components/theme/FestivalEffect'
import { Button } from '@/components/ui/Button'
import { quickAddVariant, showComparison } from '@/lib/commerce/product'
import type { ActiveFestival } from '@/lib/data/festivals'
import { resolveImage } from '@/lib/media'
import { heroColours } from '@/lib/theme'
import type { Homepage, Product, StoreSetting } from '@/payload-types'

import { HeroStage, type HeroSlide } from './HeroStage'

const marketplaceLabel = { amazon: 'Amazon', flipkart: 'Flipkart', meesho: 'Meesho' } as const

function publishedProduct(p: number | Product | null | undefined): Product | null {
  return p && typeof p === 'object' ? p : null
}

function Headline({ text, highlight }: { text: string; highlight?: string | null }) {
  const word = highlight?.trim()
  const at = word ? text.indexOf(word) : -1
  if (!word || at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <span className="rounded-[0.2em] bg-[color-mix(in_srgb,var(--color-accent)_14%,white)] box-decoration-clone px-[0.14em]">
        {word}
      </span>
      {text.slice(at + word.length)}
    </>
  )
}

/** A homepage global saved without its hero group renders the same as one with no products picked. */
const EMPTY_HERO = { headline: '' } as Homepage['hero']

function buildSlides(homepage: Homepage, hero: Homepage['hero'], festival: ActiveFestival | null): HeroSlide[] {
  const rows = homepage.heroSlides?.length
    ? homepage.heroSlides
    : [
        { product: hero.productA, override: hero.imageOverrideA },
        { product: hero.productB, override: hero.imageOverrideB },
      ]

  return rows.flatMap((row, i) => {
    const product = publishedProduct(row.product)
    if (!product) return []
    // The stored hero size is cropped square, so a cutout uses the uncropped original
    const cutout =
      'cutout' in row && row.cutout && typeof row.cutout === 'object'
        ? resolveImage({ ...row.cutout, sizes: undefined }, 'hero', product.title)
        : null
    const image =
      cutout ??
      ('override' in row ? resolveImage(row.override, 'hero', product.title) : null) ??
      resolveImage(product.images?.[0], 'hero', product.title)
    const compare = showComparison(product) ? product.compareAt : null

    return [
      {
        id: `${i}-${product.id}`,
        productId: product.id,
        title: product.title,
        href: `/p/${product.slug}`,
        price: product.price,
        compare: compare?.price
          ? {
              price: compare.price,
              marketplace: compare.marketplace ? marketplaceLabel[compare.marketplace] : 'Amazon',
            }
          : null,
        word: festival?.festival.word?.trim() || ('word' in row ? row.word.trim() : '') || null,
        image: image && { ...image, cutout: Boolean(cutout) },
        colours: festival?.colours ?? heroColours('base' in row ? row : null, i),
        quickAdd: quickAddVariant(product),
        linkLabel: product.variants.some((v) => v.stock > 0) ? 'Choose colour' : 'View',
      },
    ]
  })
}

export function Hero({
  homepage,
  festival,
  ratings,
}: {
  homepage: Homepage
  festival: ActiveFestival | null
  ratings: NonNullable<StoreSetting['social']>['ratings']
}) {
  const hero = homepage.hero ?? EMPTY_HERO
  const slides = buildSlides(homepage, hero, festival)

  const rated = (['amazon', 'flipkart', 'meesho'] as const).flatMap((m) => {
    const value = ratings?.[m]
    return typeof value === 'number' && value > 0 ? [{ label: marketplaceLabel[m], value }] : []
  })

  return (
    <>
      {slides.length > 0 && (
        <HeroStage slides={slides} sticker={hero.stickerText}>
          {festival && <FestivalEffect effect={festival.effect} colours={festival.colours} />}
        </HeroStage>
      )}
      <section className="mx-auto max-w-[1280px] px-4 py-10 md:grid md:grid-cols-[1.25fr_1fr] md:items-end md:gap-14 md:px-12 md:py-16">
        <div>
          {hero.pill && (
            <span className="mb-4 inline-block rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold md:text-sm">
              {hero.pill}
            </span>
          )}
          <h1 className="font-display text-[32px] leading-[1.08] font-extrabold tracking-[-0.03em] md:text-[54px]">
            <Headline text={hero.headline} highlight={hero.highlightWord} />
          </h1>
        </div>
        <div className="mt-4 md:mt-0">
          {hero.subtext && (
            <p className="mb-5 max-w-[520px] text-base leading-relaxed text-soft md:text-lg">{hero.subtext}</p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {hero.ctaPrimary?.label && hero.ctaPrimary.link && (
              <Button href={hero.ctaPrimary.link} variant="blue">
                {hero.ctaPrimary.label}
              </Button>
            )}
            {hero.ctaSecondary?.label && hero.ctaSecondary.link && (
              <Button href={hero.ctaSecondary.link} variant="white">
                {hero.ctaSecondary.label}
              </Button>
            )}
          </div>
          {rated.length > 0 && (
            <p className="mt-4 text-sm text-soft">
              <span aria-hidden="true">★</span>{' '}
              {rated.map((r, i) => (
                <React.Fragment key={r.label}>
                  {i > 0 && ' · '}
                  <b>{r.value}</b> on {r.label}
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
      </section>
    </>
  )
}
