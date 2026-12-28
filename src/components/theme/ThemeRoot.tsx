import React from 'react'

import { getActiveFestival } from '@/lib/data/festivals'

import { PreviewBar } from './PreviewBar'

/**
 * Page glow, plus the active festival's colours for everything inside.
 * No transform, filter or backdrop-filter here: they would pin the fixed cart drawer to the page instead of the screen.
 */
export async function ThemeRoot({ children }: { children: React.ReactNode }) {
  const active = await getActiveFestival()
  const style = active
    ? ({
        '--color-accent': active.accent,
        '--color-on-accent': active.onAccent,
        '--color-stage': active.colours.base,
        '--color-glow-a': active.colours.glowA,
        '--color-glow-b': active.colours.glowB,
        '--color-on-hero': active.colours.onHero,
      } as React.CSSProperties)
    : undefined

  return (
    <div className="page-glow min-h-dvh" style={style}>
      {active?.preview && <PreviewBar name={active.festival.name} />}
      {children}
    </div>
  )
}
