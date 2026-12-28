import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { resolveImage } from '@/lib/media'
import type { Category } from '@/payload-types'

const tones: Record<Category['tileColor'], string> = {
  cobalt: 'bg-cobalt',
  tomato: 'bg-tomato',
  mint: 'bg-mint',
  sun: 'bg-sun',
  pink: 'bg-pink',
}

const columns: Record<number, string> = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 4: 'md:grid-cols-4' }

export function CategoryTiles({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null
  // Tall tiles are for the pictures; without any they would be mostly empty
  const height = categories.some((c) => resolveImage(c.image, 'card', c.title))
    ? 'min-h-[230px] md:min-h-[320px]'
    : 'min-h-[120px] md:min-h-[170px]'
  const odd = categories.length % 2 === 1
  return (
    <section aria-labelledby="cats-h" className="mx-auto max-w-[1280px] px-4 pt-14 md:px-12 md:pt-20">
      <h2 id="cats-h" className="mb-5 font-display text-[26px] leading-tight font-extrabold tracking-[-0.03em] md:mb-8 md:text-[40px]">
        Shop by what you need
      </h2>
      <div className={`grid grid-cols-2 gap-3 md:gap-5 ${columns[categories.length] ?? 'md:grid-cols-3'}`}>
        {categories.map((cat, i) => {
          const image = resolveImage(cat.image, 'card', cat.title)
          return (
            <Link
              key={cat.id}
              href={`/c/${cat.slug}`}
              className={`group flex flex-col justify-between overflow-hidden rounded-card border-[1.5px] border-white p-4 text-ink shadow-glass transition-transform hover:-translate-y-1 md:p-7 ${height} ${
                tones[cat.tileColor] ?? tones.mint
              } ${odd && i === 0 ? 'max-md:col-span-2' : ''}`}
            >
              <div>
                <h3 className="text-xl leading-tight font-extrabold tracking-[-0.02em] break-words md:text-[30px]">
                  {cat.title}
                </h3>
                {cat.description && <p className="mt-1.5 text-sm leading-snug md:text-base">{cat.description}</p>}
                <span className="mt-2 block text-sm font-bold md:mt-3 md:text-base">Explore →</span>
              </div>
              {image && (
                <div className="relative -mr-8 -mb-8 size-32 flex-none self-end overflow-hidden rounded-[28px] bg-white transition-transform duration-300 group-hover:scale-105 md:-mr-10 md:-mb-12 md:size-52">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 208px, 128px"
                    className="object-cover"
                  />
                </div>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
