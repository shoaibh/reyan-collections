'use client'

import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { PriceTag } from '@/components/product/PriceTag'
import { QuickAdd } from '@/components/product/QuickAdd'
import { formatINR } from '@/lib/format'
import type { HeroColours } from '@/lib/theme'

export type HeroSlide = {
  id: string
  productId: number
  title: string
  href: string
  price: number
  compare: { price: number; marketplace: string } | null
  word: string | null
  image: { src: string; alt: string; cutout: boolean } | null
  colours: HeroColours
  /** The variant to add when nothing has to be chosen first */
  quickAdd: string | null
  linkLabel: string
}

const SLIDE_MS = 4500

/** Upper bound of a word's width in em, from Syne 800's capitals (W and M are far wider than the rest). */
const wordWidth = (word: string) =>
  [...word.toUpperCase()].reduce((sum, c) => sum + (c === 'W' ? 1.9 : c === 'M' ? 1.6 : c === 'I' ? 0.45 : 1.33), 0)

const glow = (colour: string) => ({ background: `radial-gradient(closest-side, ${colour} 25%, transparent)` })

export function HeroStage({
  slides,
  sticker,
  children,
}: {
  slides: HeroSlide[]
  sticker?: string | null
  children?: React.ReactNode
}) {
  const stage = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const slide = slides[index] ?? slides[0]!
  const several = slides.length > 1

  useEffect(() => {
    const el = stage.current
    if (!el || !playing || !several) return
    let onScreen = false
    const seen = new IntersectionObserver(
      (entries) => {
        onScreen = entries.at(-1)!.isIntersecting
      },
      { threshold: 0.3 },
    )
    seen.observe(el)
    const timer = setInterval(() => {
      const still =
        'lite' in document.documentElement.dataset || matchMedia('(prefers-reduced-motion: reduce)').matches
      // A tap leaves :hover stuck on touch screens, so only a real pointer counts
      const hovered = matchMedia('(hover: hover)').matches && el.matches(':hover')
      if (onScreen && !still && !hovered && !document.hidden) setIndex((i) => (i + 1) % slides.length)
    }, SLIDE_MS)
    return () => {
      seen.disconnect()
      clearInterval(timer)
    }
  }, [playing, several, slides.length])

  // Any tap or focus stops the slides, except on the button that starts and stops them
  const stop = (event: React.SyntheticEvent) => {
    if (!(event.target as Element).closest('[data-playback]')) setPlaying(false)
  }

  return (
    <section
      ref={stage}
      data-testid="hero-visual"
      data-on-hero={slide.colours.onHero === '#ffffff' ? 'light' : 'dark'}
      aria-roledescription="carousel"
      aria-label="Featured products"
      onClick={stop}
      onFocus={stop}
      style={{ color: slide.colours.onHero }}
      // The phone height leaves room under the price card for the WhatsApp button
      className="relative isolate -mt-17 flex h-[min(640px,calc(100svh-8rem))] min-h-[440px] flex-col overflow-hidden pt-17 md:-mt-21 md:h-[min(720px,88svh)] md:min-h-[560px] md:pt-21"
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          aria-hidden="true"
          style={{ background: s.colours.base }}
          className={`absolute inset-0 -z-10 overflow-hidden transition-[opacity,visibility] duration-700 ${
            i === index ? '' : 'invisible opacity-0 *:[animation-play-state:paused]'
          }`}
        >
          <i
            style={glow(s.colours.glowA)}
            className="absolute top-[-14%] left-[-38%] aspect-square w-[130%] animate-drift md:top-[-40%] md:left-[-14%] md:w-[70%]"
          />
          <i
            style={glow(s.colours.glowB)}
            className="absolute top-[14%] right-[-52%] aspect-square w-[130%] animate-drift [animation-delay:-5s] md:top-[-10%] md:right-[-18%] md:w-[70%]"
          />
          {/* White light only where the text is dark, so white text keeps its contrast */}
          <i
            style={glow(s.colours.onHero === '#ffffff' ? s.colours.glowA : '#ffffff')}
            className="absolute bottom-[-24%] left-[-10%] aspect-square w-[110%] animate-drift [animation-delay:-9s] md:bottom-[-60%] md:left-[18%] md:w-[60%]"
          />
        </div>
      ))}

      <div className="relative z-10 min-h-0 flex-1 [container-type:size] md:-mb-20">
        {slides.map((s, i) => (
          <div
            key={s.id}
            aria-hidden={i !== index}
            style={
              {
                '--word': s.word ? `min(calc(90cqw / ${wordWidth(s.word).toFixed(2)}), 46cqh, 300px)` : '0px',
              } as React.CSSProperties
            }
            className={`absolute inset-0 transition-[opacity,visibility,translate] duration-700 ${
              i === index ? '' : 'invisible translate-y-8 opacity-0'
            }`}
          >
            {s.word && (
              <span
                aria-hidden="true"
                style={{ color: s.colours.onHero }}
                className="absolute inset-x-0 top-0 text-center font-display text-[length:var(--word)] leading-[0.9] font-extrabold tracking-[-0.03em] whitespace-nowrap uppercase"
              >
                {s.word}
              </span>
            )}
            {s.image && (
              <div
                className={`absolute inset-x-4 bottom-0 grid place-items-center ${
                  s.image.cutout ? 'top-[calc(var(--word)*0.66+10px)]' : 'top-[calc(var(--word)*0.76)]'
                }`}
              >
                {s.image.cutout ? (
                  <div className="relative h-full w-full max-w-[600px] animate-float">
                    <Image
                      src={s.image.src}
                      alt={s.image.alt}
                      fill
                      preload={i === 0}
                      sizes="(min-width: 768px) 600px, 92vw"
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div className="glass-lite relative aspect-square h-[min(100%,82cqw)] overflow-hidden rounded-[32px]">
                    <Image
                      src={s.image.src}
                      alt={s.image.alt}
                      fill
                      preload={i === 0}
                      sizes="(min-width: 768px) 480px, 82vw"
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            )}
            {sticker && i === 0 && (
              <span className="absolute bottom-2 left-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink md:bottom-24 md:left-12 md:text-sm">
                {sticker}
              </span>
            )}
          </div>
        ))}
      </div>

      {children}

      <div className="relative z-30 mx-auto flex w-full max-w-[1280px] flex-col px-4 pb-4 md:flex-row md:items-end md:justify-between md:px-12 md:pb-10">
        {several && (
          <div className="flex items-center gap-1.5 md:w-[340px]">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show ${s.title}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className="grid h-11 min-w-11 flex-1 items-center rounded-lg"
              >
                <span className={`h-1 rounded-full bg-current ${i === index ? '' : 'opacity-35'}`} />
              </button>
            ))}
            <button
              type="button"
              data-playback
              aria-label={playing ? 'Pause slides' : 'Play slides'}
              onClick={() => setPlaying((p) => !p)}
              className="grid size-11 flex-none place-items-center rounded-full motion-reduce:hidden [html[data-lite]_&]:hidden"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={playing ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z'} />
              </svg>
            </button>
          </div>
        )}
        <div
          aria-live={playing ? 'off' : 'polite'}
          className="glass flex min-h-[116px] items-center justify-between gap-3 rounded-card p-4 md:ml-auto md:w-[400px] md:p-5"
        >
          {/* Keyed, so a tap that began on one product can never land on the next one */}
          <div key={slide.id} className="contents">
            <div className="min-w-0">
              <Link href={slide.href} className="mb-1 flex min-h-11 items-center rounded text-sm leading-snug font-medium">
                <span className="line-clamp-2">{slide.title}</span>
              </Link>
              {slide.compare ? (
                <PriceTag price={slide.price} compare={slide.compare.price} marketplace={slide.compare.marketplace} />
              ) : (
                <b className="text-2xl leading-tight font-extrabold md:text-[28px]">{formatINR(slide.price)}</b>
              )}
            </div>
            {slide.quickAdd ? (
              <QuickAdd
                productId={slide.productId}
                variantId={slide.quickAdd}
                title={slide.title}
                look="button"
                className="flex-none max-[359px]:px-4"
              />
            ) : (
              <Link
                href={slide.href}
                className="grid min-h-12 flex-none place-items-center rounded-2xl bg-accent px-5 text-base font-bold text-on-accent transition-transform hover:-translate-y-0.5 active:scale-[0.98] max-[359px]:px-3"
              >
                {slide.linkLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
