'use client'

import Link from 'next/link'
import React, { useEffect, useId, useState } from 'react'

import type { NavLink } from '@/lib/nav'

export function MobileMenu({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-glass"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d={open ? 'M3 3l12 12M15 3L3 15' : 'M2 4h14M2 9h14M2 14h14'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute inset-x-4 top-full z-30 rounded-card bg-white p-4 text-ink shadow-lift"
      >
        <nav aria-label="Main" className="flex flex-col gap-1 text-lg font-semibold">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-2 py-2.5 hover:bg-page">
              {l.label}
            </Link>
          ))}
        </nav>
        <form action="/shop" method="get" role="search" className="mt-3 flex gap-2">
          <input
            type="search"
            maxLength={80}
            name="q"
            placeholder="Search…"
            aria-label="Search products"
            className="min-w-0 flex-1 rounded-xl border border-field bg-white px-4 py-2.5 text-base text-ink placeholder:text-softer"
          />
          <button type="submit" className="min-h-12 rounded-2xl bg-accent px-5 font-bold text-on-accent">
            Search
          </button>
        </form>
      </div>
    </div>
  )
}
