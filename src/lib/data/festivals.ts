import { cookies, headers } from 'next/headers'
import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'

import type { Festival } from '@/payload-types'

import { FESTIVAL_PRESETS, heroColours, INK, pickActive, textOn } from '../theme'
import type { Effect, HeroColours } from '../theme'
import { cached } from './cache'
import { getClient } from './getPayloadClient'

export const PREVIEW_COOKIE = 'festival-preview'

export type ActiveFestival = {
  festival: Festival
  colours: HeroColours
  accent: string
  onAccent: string
  effect: Effect
  preview: boolean
}

// depth 1 leaves featured.products as ids: with overrideAccess a deeper read would expose drafts.
// Load the products through getCurated(featured.slug), which respects publish status.
const listEnabled = cached<Festival[]>(
  async () => {
    const payload = await getClient()
    const { docs } = await payload.find({
      collection: 'festivals',
      where: { enabled: { equals: true } },
      pagination: false,
      depth: 1,
      overrideAccess: true,
    })
    return docs
  },
  ['festivals', 'enabled'],
  ['festivals', 'curated', 'products'],
)

async function previewed(): Promise<Festival | null> {
  const id = Number((await cookies()).get(PREVIEW_COOKIE)?.value)
  if (!Number.isInteger(id) || id <= 0) return null
  const payload = await getClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return null
  return payload.findByID({
    collection: 'festivals',
    id,
    depth: 1,
    disableErrors: true,
    overrideAccess: true,
  })
}

export const getActiveFestival = cache(async (): Promise<ActiveFestival | null> => {
  try {
    const preview = await previewed()
    // The date is checked on every call, outside the cache, so a festival starts and ends on time
    const festival = preview ?? pickActive(await listEnabled(), new Date())
    if (!festival) return null
    const palette =
      festival.palette === 'custom' ? festival : FESTIVAL_PRESETS[festival.palette]
    const accent = palette.accent ?? FESTIVAL_PRESETS.diwali.accent
    return {
      festival,
      colours: heroColours(palette, 0),
      accent,
      onAccent: textOn([accent]) ?? INK,
      effect: festival.effect,
      preview: Boolean(preview),
    }
  } catch (error) {
    unstable_rethrow(error)
    console.error('Festival could not be loaded', error)
    return null
  }
})
