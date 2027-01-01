import { describe, expect, it } from 'vitest'

import type { Config } from 'payload'

import { Media } from '@/collections/Media'
import { r2FileUrl, storagePlugins } from '@/lib/storage'
import type { Env } from '@/lib/env'

const r2 = {
  MEDIA_STORAGE: 'r2',
  R2_BUCKET: 'test-bucket',
  R2_ENDPOINT: 'https://test-account.r2.example.com',
  R2_ACCESS_KEY_ID: 'test-key-id',
  R2_SECRET_ACCESS_KEY: 'test-key-secret',
  R2_PUBLIC_URL: 'https://media.reyancollection.in',
}

async function mediaWith(env: Env) {
  let config = { collections: [Media] } as Config
  for (const plugin of storagePlugins(env)) config = await plugin(config)
  return config.collections![0]
}

const columns = (media: typeof Media) =>
  media.fields.map((field) => ({
    name: 'name' in field ? field.name : undefined,
    type: field.type,
    defaultValue: 'defaultValue' in field ? field.defaultValue : undefined,
  }))

describe('storagePlugins', () => {
  // Migrations are generated with local storage and run against R2, so both must describe the same table
  it('gives the media table the same columns for local storage and R2', async () => {
    const local = await mediaWith({ MEDIA_STORAGE: 'local' })
    const live = await mediaWith(r2)

    expect(columns(live).map((column) => column.name)).toEqual(
      expect.arrayContaining(['prefix', '_objectKey']),
    )
    expect(columns(local)).toEqual(columns(live))
  })

  it('keeps files on disk for local storage and off disk for R2', async () => {
    expect((await mediaWith({ MEDIA_STORAGE: 'local' })).upload).toEqual(Media.upload)
    expect((await mediaWith(r2)).upload).toMatchObject({ disableLocalStorage: true })
  })

  it('throws naming every missing R2 variable', () => {
    expect(() => storagePlugins({ MEDIA_STORAGE: 'r2' })).toThrow(
      /R2_BUCKET.*R2_ENDPOINT.*R2_ACCESS_KEY_ID.*R2_SECRET_ACCESS_KEY.*R2_PUBLIC_URL/,
    )
    expect(() => storagePlugins({ ...r2, R2_PUBLIC_URL: '' })).toThrow('R2_PUBLIC_URL')
  })

  it('returns the plugin when R2 is fully configured', () => {
    expect(storagePlugins(r2)).toHaveLength(1)
  })
})

describe('r2FileUrl', () => {
  it('joins without a double slash and encodes the filename', () => {
    expect(r2FileUrl('https://media.reyancollection.in/', 'media', 'a b.webp')).toBe(
      'https://media.reyancollection.in/media/a%20b.webp',
    )
  })

  it('works without a trailing slash or a prefix', () => {
    expect(r2FileUrl('https://media.reyancollection.in', undefined, 'a.webp')).toBe(
      'https://media.reyancollection.in/a.webp',
    )
  })
})
