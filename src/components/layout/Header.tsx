import Link from 'next/link'
import React from 'react'

import { getNavigation } from '@/lib/data/globals'
import { resolveNavLinks } from '@/lib/nav'

import { BrandLockup } from './BrandLockup'
import { CartButton } from './CartButton'
import { MobileMenu } from './MobileMenu'

export async function Header() {
  const navigation = await getNavigation()
  const links = resolveNavLinks(navigation.items)

  // The home stage slides up under this fixed height (HeroStage's negative margin matches it)
  // and says when its colours need light text
  return (
    <header className="relative z-30 mx-auto flex h-17 max-w-[1280px] items-center justify-between gap-3 px-4 text-ink md:h-21 md:px-12 [body:has([data-on-hero=light])_&]:text-white">
      <BrandLockup />
      <nav aria-label="Main" className="mx-6 hidden gap-7 text-base font-semibold md:flex">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center rounded underline-offset-4 hover:underline">
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2 md:gap-3">
        <form action="/shop" method="get" role="search" className="hidden md:block">
          <input
            type="search"
            maxLength={80}
            name="q"
            placeholder="Search…"
            aria-label="Search products"
            className="h-11 w-[200px] rounded-full border border-field bg-white px-5 text-base text-ink placeholder:text-softer"
          />
        </form>
        <Link
          href="/shop"
          aria-label="Search products"
          className="flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-glass md:hidden"
        >
          <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
            <circle cx="7.2" cy="7.2" r="4.8" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M11 11l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </Link>
        <CartButton />
        <MobileMenu links={links} />
      </div>
    </header>
  )
}
