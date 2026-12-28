'use client'

import React, { useEffect, useRef } from 'react'

import type { Effect, HeroColours } from '@/lib/theme'

const TAU = Math.PI * 2

/** Decorative particles over the hero. Its parent must be positioned. */
export function FestivalEffect({ effect, colours }: { effect: Effect; colours: HeroColours }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { glowA, glowB, onHero } = colours

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || effect === 'none') return

    const tints = {
      sparks: ['#ffd27a', '#fff3c4'],
      stars: [onHero, '#ffd27a'],
      powder: [glowA, glowB, '#ffd23f'],
      snow: ['#ffffff'],
    }[effect]
    const particles = Array.from({ length: window.innerWidth < 768 ? 40 : 90 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: effect === 'powder' ? 3 + Math.random() * 6 : 1 + Math.random() * 2.2,
      speed: 0.04 + Math.random() * 0.08,
      phase: Math.random() * TAU,
      tint: tints[i % tints.length]!,
    }))
    // Direction and pace: positive rises, negative falls
    const rise = { sparks: 1.6, stars: 0, powder: 0.4, snow: -1 }[effect]

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let onScreen = false
    let raf = 0
    let last = 0

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        p.y = (p.y - rise * p.speed * dt + 1) % 1
        const wave = Math.sin(now / 900 + p.phase)
        ctx.globalAlpha = {
          sparks: p.y * (0.6 + 0.4 * wave),
          stars: Math.abs(wave),
          powder: 0.55,
          snow: 0.85,
        }[effect]
        ctx.fillStyle = p.tint
        ctx.beginPath()
        ctx.arc(p.x * width + (effect === 'stars' ? 0 : wave * 12), p.y * height, p.size, 0, TAU)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    const update = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (reduced.matches || 'lite' in document.documentElement.dataset) ctx.clearRect(0, 0, width, height)
      else if (onScreen && !document.hidden) raf = requestAnimationFrame(frame)
    }

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.scale(ratio, ratio)
    })
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries.at(-1)!.isIntersecting
      update()
    })
    resize.observe(canvas)
    seen.observe(canvas)
    document.addEventListener('visibilitychange', update)
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', update)
      reduced.removeEventListener('change', update)
    }
  }, [effect, glowA, glowB, onHero])

  if (effect === 'none') return null
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 size-full" />
}
