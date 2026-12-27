import type { Metadata } from 'next'
import React from 'react'

import { LinkButton } from '@/components/links/LinkButton'
import { getLinksPage } from '@/lib/data/globals'

export const metadata: Metadata = { title: 'Links' }

export default async function LinksPage() {
  const links = await getLinksPage()
  const buttons = (links.buttons ?? []).filter((b) => b.enabled !== false)

  return (
    <div className="page-glow min-h-screen">
      <div className="mx-auto max-w-[480px] px-4 pt-[34px] pb-10 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-circle.jpg"
          alt="Reyan Collections logo"
          width={150}
          height={150}
          className="mx-auto mt-3 mb-4 block size-[150px] rounded-full bg-white p-2 shadow-glass"
        />
        <h1 className="text-[22px] font-display font-extrabold tracking-[-0.03em] break-words sm:text-[27px]">Reyan Collections</h1>
        {links.tagline && (
          <p className="glass-lite mt-3 inline-block rounded-full px-4 py-1.5 text-sm font-bold">
            {links.tagline}
          </p>
        )}
        <div className="mt-5">
          {buttons.map((b) => (
            <LinkButton key={b.id ?? b.label} label={b.label} url={b.url} iconType={b.iconType} highlight={b.highlight} />
          ))}
        </div>
        <p className="mt-[18px] text-xs text-softer">GST-registered business · Ships across India</p>
      </div>
    </div>
  )
}
