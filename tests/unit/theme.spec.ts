import { describe, expect, it } from 'vitest'

import {
  contrast,
  DEFAULT_PALETTES,
  FESTIVAL_PRESETS,
  heroColours,
  indiaDay,
  INK,
  pickActive,
  textOn,
} from '@/lib/theme'

describe('contrast and textOn', () => {
  it('matches the WCAG extremes', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#ffffff', '#ffffff')).toBe(1)
  })
  it('picks white on dark, ink on light, and nothing for a mix or a bad code', () => {
    expect(textOn(['#000000', '#24083a'])).toBe('#ffffff')
    expect(textOn(['#ffffff', '#ffd23f'])).toBe(INK)
    expect(textOn(['#ffffff', '#000000'])).toBeNull()
    expect(textOn(['red'])).toBeNull()
  })
  it('passes every built-in palette, and every accent works on buttons', () => {
    for (const p of [...DEFAULT_PALETTES, ...Object.values(FESTIVAL_PRESETS)]) {
      expect(textOn([p.base, p.glowA, p.glowB]), p.base).not.toBeNull()
    }
    for (const { accent } of Object.values(FESTIVAL_PRESETS)) {
      expect(textOn([accent]), accent).not.toBeNull()
      expect(contrast(accent, '#ffffff'), accent).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('heroColours', () => {
  it('keeps a readable palette', () => {
    expect(heroColours({ base: '#000000', glowA: '#111111', glowB: '#222222' }, 0).onHero).toBe(
      '#ffffff',
    )
  })
  it('falls back by index when missing or unreadable', () => {
    expect(heroColours(null, 1)).toMatchObject(DEFAULT_PALETTES[1]!)
    expect(heroColours({ base: '#000000' }, 5)).toMatchObject(DEFAULT_PALETTES[1]!)
    expect(
      heroColours({ base: '#000000', glowA: '#ffffff', glowB: '#000000' }, 2),
    ).toMatchObject(DEFAULT_PALETTES[2]!)
  })
})

describe('pickActive', () => {
  // As the admin day picker stores them: around noon UTC
  const row = (name: string, start: string, end: string, enabled = true) => ({
    name,
    enabled,
    startDate: `${start}T11:30:00.000Z`,
    endDate: `${end}T11:30:00.000Z`,
  })
  const diwali = row('diwali', '2026-11-05', '2026-11-10')
  const at = (iso: string) => pickActive([diwali], new Date(iso))?.name ?? null

  it('reads days in India time', () => {
    expect(indiaDay('2026-11-04T18:29:59Z')).toBe('2026-11-04')
    expect(indiaDay('2026-11-04T18:30:00Z')).toBe('2026-11-05')
    expect(indiaDay('2026-11-05T11:30:00.000Z')).toBe('2026-11-05')
  })
  it('starts and ends at midnight in India, both days included', () => {
    expect(at('2026-11-04T18:29:59Z')).toBeNull()
    expect(at('2026-11-04T18:30:00Z')).toBe('diwali')
    expect(at('2026-11-10T18:29:59Z')).toBe('diwali')
    expect(at('2026-11-10T18:30:00Z')).toBeNull()
  })
  it('prefers the later start on overlap and ignores disabled rows', () => {
    const late = row('late', '2026-11-08', '2026-11-20')
    const off = row('off', '2026-11-09', '2026-11-20', false)
    expect(pickActive([diwali, late, off], new Date('2026-11-09T12:00:00Z'))?.name).toBe('late')
  })
})
