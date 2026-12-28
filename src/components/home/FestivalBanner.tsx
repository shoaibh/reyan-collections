import { getImageProps } from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Festival, Media } from '@/payload-types'

function source(media: number | Media | null | undefined, alt: string) {
  if (!media || typeof media !== 'object' || !media.url || !media.width || !media.height) return null
  return getImageProps({
    src: media.url,
    width: media.width,
    height: media.height,
    alt,
    sizes: '(min-width: 1280px) 1184px, 94vw',
  }).props
}

/** The festival's linked picture: one for phones and one for wider screens; either stands in for the other. */
export function FestivalBanner({ festival }: { festival: Festival }) {
  const alt = festival.bannerAlt?.trim() || festival.name
  const desktop = source(festival.bannerDesktop, alt)
  const image = source(festival.bannerPhone, alt) ?? desktop
  if (!image) return null

  const picture = (
    <picture>
      {desktop && (
        <source
          media="(min-width: 768px)"
          srcSet={desktop.srcSet}
          sizes={desktop.sizes}
          width={desktop.width}
          height={desktop.height}
        />
      )}
      <img {...image} alt={alt} className="h-auto w-full rounded-card" />
    </picture>
  )
  const link = festival.bannerLink?.trim()

  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-10 md:px-12 md:pb-14">
      {link ? (
        <Link href={link} className="block rounded-card">
          {picture}
        </Link>
      ) : (
        picture
      )}
    </div>
  )
}
