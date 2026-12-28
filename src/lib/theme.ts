export type Palette = { base: string; glowA: string; glowB: string }
export type Effect = 'none' | 'sparks' | 'stars' | 'powder' | 'snow'
export type HeroColours = Palette & { onHero: string }

export const INK = '#12132b'
const WHITE = '#ffffff'

export const DEFAULT_PALETTES: Palette[] = [
  { base: '#eaf0ff', glowA: '#ff8a75', glowB: '#ffd23f' },
  { base: '#eef8ff', glowA: '#7cd0ff', glowB: '#ff9ecf' },
  { base: '#f3ffe8', glowA: '#c6f45a', glowB: '#5ee6d8' },
  { base: '#fff0f6', glowA: '#ff9ac1', glowB: '#ffc09a' },
]

// Accents are also buttons on white cards, so each gold/brand colour keeps 3:1 against white
export const FESTIVAL_PRESETS: Record<
  'diwali' | 'eid' | 'holi' | 'christmas',
  Palette & { accent: string }
> = {
  diwali: { base: '#24083a', glowA: '#7a1248', glowB: '#46198a', accent: '#c48600' },
  eid: { base: '#04372c', glowA: '#0b6b4f', glowB: '#0f4d5c', accent: '#c48600' },
  holi: { base: '#fff6c2', glowA: '#ff6fb5', glowB: '#3fe0d0', accent: '#c4146c' },
  christmas: { base: '#0b3d2e', glowA: '#9e1b32', glowB: '#136f45', accent: '#c2410c' },
}

const HEX = /^#[0-9a-f]{6}$/i

export const isHex = (value: unknown): value is string => typeof value === 'string' && HEX.test(value)

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** WCAG contrast ratio of two #rrggbb colours. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/** White or ink, whichever reads better on the worst of `colours`; null if neither reaches 4.5:1 on all. */
export function textOn(colours: string[]): string | null {
  if (!colours.every(isHex)) return null
  const worst = (text: string) => Math.min(...colours.map((c) => contrast(text, c)))
  const best = worst(WHITE) >= worst(INK) ? WHITE : INK
  return worst(best) >= 4.5 ? best : null
}

export function heroColours(
  p: Partial<Record<keyof Palette, string | null>> | null | undefined,
  index: number,
): HeroColours {
  const { base, glowA, glowB } = p ?? {}
  if (isHex(base) && isHex(glowA) && isHex(glowB)) {
    const onHero = textOn([base, glowA, glowB])
    if (onHero) return { base, glowA, glowB, onHero }
  }
  const fallback = DEFAULT_PALETTES[index % DEFAULT_PALETTES.length]!
  return { ...fallback, onHero: textOn(Object.values(fallback))! }
}

/** The calendar day (YYYY-MM-DD) in India. India has no daylight saving, so the offset is fixed. */
export function indiaDay(d: Date | string): string {
  return new Date(new Date(d).getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

/** The enabled row whose days (inclusive) include today in India; on overlap the later start wins. */
export function pickActive<
  T extends { enabled?: boolean | null; startDate: string; endDate: string },
>(rows: T[], now: Date): T | null {
  const today = indiaDay(now)
  const live = rows.filter(
    (r) => r.enabled && indiaDay(r.startDate) <= today && today <= indiaDay(r.endDate),
  )
  return live.sort((a, b) => indiaDay(b.startDate).localeCompare(indiaDay(a.startDate)))[0] ?? null
}
