import { describe, expect, it } from 'vitest'

import { mediaFileProblem } from '@/lib/mediaFile'

describe('mediaFileProblem', () => {
  it.each(['a.jpg', 'a.JPEG', 'a.b.png', 'a.webp'])('accepts %s', (name) => {
    expect(mediaFileProblem(name, 'image/jpeg')).toBeUndefined()
  })

  it.each(['Mic and Speaker', 'photo v1.2', '', undefined])('asks for a file ending when the name is %s', (name) => {
    expect(mediaFileProblem(name, 'image/png')).toMatch(/must end in \.jpg/)
  })

  it('names the allowed types for any other file', () => {
    expect(mediaFileProblem('a.heic', 'image/heic')).toMatch(/JPG, PNG or WebP/)
    expect(mediaFileProblem('a.jpg', 'image/heic')).toMatch(/JPG, PNG or WebP/)
    expect(mediaFileProblem('a.heic', undefined)).toMatch(/JPG, PNG or WebP/)
  })
})
