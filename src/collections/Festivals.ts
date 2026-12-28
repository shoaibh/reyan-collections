import type { CollectionConfig, TextFieldSingleValidation } from 'payload'

import { isAdmin } from '../access/isAdmin'
import { revalidate } from '../lib/revalidate'
import { contrast, indiaDay, isHex, textOn } from '../lib/theme'
import { hexColour, paletteBase, safeUrl, UNREADABLE_PALETTE } from '../lib/validators'

const REQUIRED = 'This field is required.'

const colour = (name: string, label: string, validate: TextFieldSingleValidation) => ({
  name,
  label,
  type: 'text' as const,
  validate,
})

const requiredGlow: TextFieldSingleValidation = (value, options) =>
  value ? hexColour(value, options) : REQUIRED

export const Festivals: CollectionConfig = {
  slug: 'festivals',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'startDate', 'endDate', 'enabled'],
    description: 'Dress up the shop for a festival. It turns on and off by itself on the dates you pick.',
    preview: (doc) => (doc?.id ? `/festival-preview?id=${doc.id}` : null),
  },
  access: {
    read: isAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        revalidate(['festivals'])
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidate(['festivals'])
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'For example: Diwali' } },
    {
      name: 'word',
      type: 'text',
      maxLength: 8,
      admin: { description: 'One giant word shown behind the products, up to 8 letters.' },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Tick to let this show on the shop between its dates.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: {
            description: 'First day it shows (India time).',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
          },
        },
        {
          name: 'endDate',
          type: 'date',
          required: true,
          admin: {
            description: 'Last day it shows, including that whole day.',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
          },
          validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
            if (!value) return REQUIRED
            const { startDate } = siblingData as { startDate?: string | Date }
            if (startDate && indiaDay(value as string) < indiaDay(startDate)) {
              return 'The last day cannot be before the first day.'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Look',
      fields: [
        {
          name: 'palette',
          type: 'select',
          required: true,
          defaultValue: 'diwali',
          label: 'Colours',
          options: [
            { label: 'Diwali (purple and gold)', value: 'diwali' },
            { label: 'Eid (green and gold)', value: 'eid' },
            { label: 'Holi (bright colours)', value: 'holi' },
            { label: 'Christmas (green and red)', value: 'christmas' },
            { label: 'My own colours', value: 'custom' },
          ],
        },
        {
          type: 'row',
          admin: { condition: (data) => data?.palette === 'custom' },
          fields: [
            colour('base', 'Background colour', (value, options) =>
              value ? paletteBase(value, options) : REQUIRED,
            ),
            colour('glowA', 'Glow colour 1', requiredGlow),
            colour('glowB', 'Glow colour 2', requiredGlow),
            colour('accent', 'Button colour', (value) => {
              if (!value) return REQUIRED
              if (!isHex(value)) return 'Use a colour code like #c4146c'
              if (!textOn([value])) return UNREADABLE_PALETTE
              return contrast(value, '#ffffff') >= 3
                ? true
                : 'This colour is too pale for buttons on white. Pick a darker one.'
            }),
          ],
        },
        {
          name: 'effect',
          type: 'select',
          required: true,
          defaultValue: 'none',
          label: 'Moving decoration',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Sparks', value: 'sparks' },
            { label: 'Stars', value: 'stars' },
            { label: 'Colour powder', value: 'powder' },
            { label: 'Snow', value: 'snow' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Message, banner and products',
      fields: [
        {
          name: 'announcement',
          type: 'text',
          admin: { description: 'Short message shown first in the top bar.' },
        },
        {
          name: 'bannerPhone',
          type: 'upload',
          relationTo: 'media',
          label: 'Banner for phones',
        },
        {
          name: 'bannerDesktop',
          type: 'upload',
          relationTo: 'media',
          label: 'Banner for computers',
        },
        {
          name: 'bannerAlt',
          type: 'text',
          label: 'Banner description',
          admin: { description: 'What the banner says, for people who cannot see it.' },
        },
        {
          name: 'bannerLink',
          type: 'text',
          validate: safeUrl,
          admin: { description: 'Where a tap on the banner goes, like /shop' },
        },
        {
          name: 'featured',
          type: 'relationship',
          relationTo: 'curated',
          label: 'Featured collection',
          admin: { description: 'These products replace the favourites on the home page.' },
        },
      ],
    },
  ],
}
