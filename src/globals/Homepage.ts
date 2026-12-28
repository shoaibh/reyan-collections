import type { GlobalConfig } from 'payload'

import { isAdmin } from '../access/isAdmin'
import { publishedOrAdmin } from '../access/publishedOrAdmin'
import { revalidate } from '../lib/revalidate'
import { hexColour, paletteBase } from '../lib/validators'

const cta = (name: string) => ({
  name,
  type: 'group' as const,
  fields: [
    { name: 'label', type: 'text' as const },
    { name: 'link', type: 'text' as const },
  ],
})

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidate(['global:homepage'])
        return doc
      },
    ],
  },
  label: 'Homepage',
  access: {
    read: publishedOrAdmin,
    update: isAdmin,
  },
  versions: { drafts: true },
  fields: [
    {
      name: 'announcement',
      type: 'array',
      maxRows: 3,
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'heroSlides',
      type: 'array',
      maxRows: 4,
      labels: { singular: 'Slide', plural: 'Slides' },
      admin: {
        description:
          'The big sliding products at the top of the home page. Leave empty to show the two hero products below.',
      },
      fields: [
        { name: 'product', type: 'relationship', relationTo: 'products', required: true },
        {
          name: 'word',
          type: 'text',
          required: true,
          maxLength: 8,
          admin: { description: 'One giant word behind the product, up to 8 letters.' },
        },
        {
          name: 'cutout',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Optional picture of the product with the background removed (PNG or WebP).',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'base',
              type: 'text',
              label: 'Background colour',
              validate: paletteBase,
              admin: {
                description: 'Optional, like #eaf0ff. Fill all three colours or none.',
              },
            },
            { name: 'glowA', type: 'text', label: 'Glow colour 1', validate: hexColour },
            { name: 'glowB', type: 'text', label: 'Glow colour 2', validate: hexColour },
          ],
        },
      ],
    },
    {
      name: 'hero',
      type: 'group',
      fields: [
        { name: 'pill', type: 'text' },
        { name: 'headline', type: 'text', required: true },
        { name: 'highlightWord', type: 'text' },
        { name: 'subtext', type: 'textarea' },
        cta('ctaPrimary'),
        cta('ctaSecondary'),
        { name: 'productA', type: 'relationship', relationTo: 'products' },
        { name: 'productB', type: 'relationship', relationTo: 'products' },
        { name: 'imageOverrideA', type: 'upload', relationTo: 'media' },
        { name: 'imageOverrideB', type: 'upload', relationTo: 'media' },
        { name: 'stickerText', type: 'text' },
      ],
    },
    { name: 'favouritesCollection', type: 'relationship', relationTo: 'curated' },
  ],
}
