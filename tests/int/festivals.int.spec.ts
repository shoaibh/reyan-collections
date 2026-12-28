import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, afterAll, expect, vi } from 'vitest'

import type { Festival, User } from '@/payload-types'
import { getActiveFestival } from '@/lib/data/festivals'
import { GET as previewRoute } from '@/app/(frontend)/festival-preview/route'

// The request the data layer sees: no preview cookie and no login unless a test sets them
const request = vi.hoisted(() => ({
  cookie: undefined as string | undefined,
  headers: {},
  set: [] as unknown[][],
}))
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => (request.cookie === undefined ? undefined : { value: request.cookie }),
    set: (...args: unknown[]) => request.set.push(args),
    delete: (name: string) => request.set.push([name, null]),
  }),
  headers: async () => new Headers(request.headers),
}))

let payload: Payload
let admin: User

const credentials = { email: 'festivals-admin@example.com', password: 'test-pass-123' }

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString()

const make = (data: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'festivals',
    data: {
      name: 'Diwali',
      enabled: true,
      startDate: day(-1),
      endDate: day(1),
      palette: 'diwali',
      effect: 'sparks',
      ...data,
    } as never,
  }) as Promise<Festival>

const expectRejected = async (data: Record<string, unknown>, path: string) => {
  const error = await make(data).then(
    () => undefined,
    (err: unknown) => err as Error & { data?: { errors?: { path: string }[] } },
  )
  expect(error?.data?.errors?.map((e) => e.path)).toContain(path)
}

const wipe = () => payload.delete({ collection: 'festivals', where: { id: { exists: true } } })

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  await wipe()
  admin = await payload.create({ collection: 'users', data: { ...credentials, role: 'owner' } })
})

afterAll(async () => {
  await wipe()
  await payload.delete({ collection: 'users', id: admin.id }).catch(() => undefined)
})

describe('Festivals', () => {
  it('is closed to anyone who is not an admin', async () => {
    await expect(payload.find({ collection: 'festivals', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'festivals',
        data: {
          name: 'X',
          startDate: day(0),
          endDate: day(0),
          palette: 'eid',
          effect: 'none',
        },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('rejects bad dates, colours and banner links', async () => {
    await expectRejected({ endDate: day(-3) }, 'endDate')
    await expectRejected({ word: 'DIWALI!!!' }, 'word')
    const custom = { palette: 'custom', glowA: '#111111', glowB: '#222222', accent: '#c4146c' }
    await expectRejected({ ...custom, base: 'black' }, 'base')
    await expectRejected({ ...custom }, 'base')
    await expectRejected({ ...custom, base: '#ffffff' }, 'base')
    await expectRejected({ ...custom, base: '#000000', accent: '#ffe14d' }, 'accent')
    await expectRejected({ bannerLink: '//evil.com' }, 'bannerLink')
    await expectRejected({ bannerLink: 'javascript:alert(1)' }, 'bannerLink')
  })

  it('wants all three hero slide colours or none', async () => {
    const error = await payload
      .updateGlobal({
        slug: 'homepage',
        data: { heroSlides: [{ word: 'PLAY', base: '#000000' }] } as never,
      })
      .then(
        () => undefined,
        (err: unknown) => err as Error & { data?: { errors?: { path: string }[] } },
      )
    expect(error?.data?.errors?.map((e) => e.path)).toContain('heroSlides.0.base')
  })

  it('shows nothing when festivals are disabled or out of date', async () => {
    await make({ enabled: false })
    await make({ startDate: day(-10), endDate: day(-5) })
    await make({ startDate: day(5), endDate: day(10) })
    expect(await getActiveFestival()).toBeNull()
  })

  it('saves a good one and picks it, without populating featured products', async () => {
    const curated = await payload.create({ collection: 'curated', data: { title: 'Fest picks' } })
    await make({
      name: 'Own',
      palette: 'custom',
      base: '#000000',
      glowA: '#111111',
      glowB: '#222222',
      accent: '#c4146c',
      bannerLink: '/shop',
      featured: curated.id,
    })
    const active = await getActiveFestival()
    expect(active).toMatchObject({
      festival: { name: 'Own', featured: { slug: curated.slug } },
      colours: { base: '#000000', onHero: '#ffffff' },
      accent: '#c4146c',
      onAccent: '#ffffff',
      effect: 'sparks',
      preview: false,
    })
    await payload.delete({ collection: 'curated', id: curated.id })
  })

  it('previews a disabled festival for a signed-in admin only', async () => {
    const hidden = await make({ name: 'Hidden', enabled: false, palette: 'eid' })
    request.cookie = String(hidden.id)
    expect((await getActiveFestival())?.preview).toBe(false)

    const { token } = await payload.login({ collection: 'users', data: credentials })
    request.headers = { Authorization: `JWT ${token}` }
    expect(await getActiveFestival()).toMatchObject({
      festival: { name: 'Hidden' },
      preview: true,
    })
    request.cookie = undefined
    request.headers = {}
  })

  it('only lets an admin start a preview, and anyone leave it', async () => {
    const festival = await make({ enabled: false })
    const open = (query: string, headers: HeadersInit = {}) =>
      previewRoute(new Request(`http://localhost/festival-preview?${query}`, { headers }))
    const redirectTo = (path: string) => ({ digest: expect.stringContaining(`;${path};`) })
    const { token } = await payload.login({ collection: 'users', data: credentials })
    const asAdmin = { Authorization: `JWT ${token}` }
    request.set = []

    await expect(open(`id=${festival.id}`)).rejects.toMatchObject(redirectTo('/admin/login'))
    expect((await open('id=abc', asAdmin)).status).toBe(404)
    expect((await open('id=999999', asAdmin)).status).toBe(404)
    expect(request.set).toEqual([])

    await expect(open(`id=${festival.id}`, asAdmin)).rejects.toMatchObject(redirectTo('/'))
    await expect(open('exit=1')).rejects.toMatchObject(redirectTo('/'))
    expect(request.set).toEqual([
      ['festival-preview', String(festival.id), expect.objectContaining({ httpOnly: true })],
      ['festival-preview', null],
    ])
  })
})
