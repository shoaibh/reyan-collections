import React from 'react'

import { CategoryTiles } from '@/components/home/CategoryTiles'
import { FestivalBanner } from '@/components/home/FestivalBanner'
import { Hero } from '@/components/home/Hero'
import { ProductGrid } from '@/components/home/ProductGrid'
import { TrustRow } from '@/components/home/TrustRow'
import { WhyDirect, type Marketplace } from '@/components/home/WhyDirect'
import { getCurated, listCategories, listProducts } from '@/lib/data/catalog'
import { getActiveFestival } from '@/lib/data/festivals'
import { getHomepage, getStoreSettings } from '@/lib/data/globals'
import { absoluteUrl, organizationJsonLd, serializeJsonLd } from '@/lib/seo'
import type { Curated, Product } from '@/payload-types'

async function curatedProducts(collection: number | Curated | null | undefined): Promise<Product[]> {
  const slug = typeof collection === 'object' && collection ? collection.slug : null
  const curated = slug ? await getCurated(slug) : null
  // Unpublished products come back as bare ids, so keep populated ones only
  return (curated?.products ?? []).filter((p): p is Product => typeof p === 'object')
}

export default async function HomePage() {
  const [homepage, settings, categories, allProducts, active] = await Promise.all([
    getHomepage(),
    getStoreSettings(),
    listCategories(),
    listProducts(),
    getActiveFestival(),
  ])

  const picks = await curatedProducts(active?.festival.featured)
  const products = picks.length > 0 ? picks : await curatedProducts(homepage.favouritesCollection)

  const social = settings.social
  const marketplaces: Marketplace[] = [
    { label: 'Amazon', href: social?.amazonStoreUrl?.trim() },
    { label: 'Flipkart', href: social?.flipkartStoreUrl?.trim() },
    { label: 'Meesho', href: social?.meeshoStoreUrl?.trim() },
  ].filter((m): m is Marketplace => Boolean(m.href))

  const jsonLd = serializeJsonLd(organizationJsonLd(settings, absoluteUrl('/')))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Hero homepage={homepage} festival={active} ratings={social?.ratings} />
      {active && <FestivalBanner festival={active.festival} />}
      <TrustRow returnWindowDays={settings.commerce?.returnWindowDays ?? 7} />
      <CategoryTiles categories={categories} />
      <ProductGrid
        title={active && picks.length > 0 ? `${active.festival.name} picks` : "This week's favourites"}
        products={products}
        total={allProducts.length}
      />
      <WhyDirect marketplaces={marketplaces} />
    </>
  )
}
