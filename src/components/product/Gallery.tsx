'use client'

import Image from 'next/image'
import React, { useRef, useState } from 'react'

export type GalleryImage = { src: string; thumb: string; alt: string }

/** Swipeable strip (scroll-snap) on a phone, with thumbnails that jump to a slide on desktop. */
export function Gallery({ images }: { images: GalleryImage[] }) {
  const strip = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  if (images.length === 0) return <div className="aspect-square rounded-card bg-linear-to-b from-white to-page shadow-glass" />

  const goTo = (index: number) => {
    const el = strip.current
    if (!el) return
    el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' })
  }

  return (
    <div data-testid="gallery" className="min-w-0">
      <div
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget
          setActive(Math.round(el.scrollLeft / el.clientWidth))
        }}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-card border border-white bg-white shadow-glass [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <div key={image.src} className="relative aspect-square w-full shrink-0 snap-center">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority={i === 0}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className="mt-3 flex justify-center gap-1.5 md:hidden" aria-hidden="true">
            {images.map((image, i) => (
              <span
                key={image.src}
                className={`size-2 rounded-full ${i === active ? 'bg-ink' : 'bg-field/50'}`}
              />
            ))}
          </div>
          <div className="mt-4 hidden flex-wrap gap-3 md:flex">
            {images.map((image, i) => (
              <button
                key={image.src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active ? 'true' : undefined}
                className={`relative size-[72px] overflow-hidden rounded-xl border bg-white ${
                  i === active ? 'border-accent ring-1 ring-accent' : 'border-line opacity-70 hover:opacity-100'
                }`}
              >
                <Image src={image.thumb} alt="" fill sizes="72px" className="object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
