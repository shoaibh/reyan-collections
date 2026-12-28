import type { NumberFieldValidation, TextFieldSingleValidation } from 'payload'

import { isHex, textOn } from './theme'

export const UNREADABLE_PALETTE =
  'These colours are too different in brightness for text to be readable on all of them. Make them all light or all dark.'

const HEX_MESSAGE = 'Use a colour code like #ff8a75'

export const hexColour: TextFieldSingleValidation = (value) =>
  !value || isHex(value) ? true : HEX_MESSAGE

/** For the `base` field of a base/glowA/glowB trio: all three or none, and text must be readable on them. */
export const paletteBase: TextFieldSingleValidation = (value, { siblingData }) => {
  const { glowA, glowB } = siblingData as { glowA?: string | null; glowB?: string | null }
  const trio = [value, glowA, glowB]
  if (trio.every((c) => !c)) return true
  if (value && !isHex(value)) return HEX_MESSAGE
  if (trio.some((c) => !c)) return 'Fill in all three colours, or leave all three empty.'
  // A badly written glow colour is reported on its own field
  if (!trio.every(isHex)) return true
  return textOn(trio as string[]) ? true : UNREADABLE_PALETTE
}

export const wholeNumber =
  (min: number, unit = 'rupees'): NumberFieldValidation =>
  (value, { required }) => {
    if (value === undefined || value === null) {
      return required ? 'This field is required.' : true
    }
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return `Must be a whole number of ${unit}`
    }
    if (value < min) return `Must be at least ${min}`
    return true
  }

const SAFE_URL_MESSAGE = 'Use an https:// link or a site path like /shop'

/** A site path: one leading slash, and no backslash or control character browsers read as a slash. */
export const isSitePath = (value: string): boolean =>
  value.startsWith('/') && !value.startsWith('//') && !/[\\\t\r\n]/.test(value)

/** Admin-entered links: only https URLs or site paths (a single leading slash). */
export const safeUrl: TextFieldSingleValidation = (value, { required }) => {
  if (value === undefined || value === null || value === '') {
    return required ? 'This field is required.' : true
  }
  if (typeof value !== 'string') return SAFE_URL_MESSAGE
  if (/[\\\t\r\n]/.test(value)) return SAFE_URL_MESSAGE
  if (value.startsWith('/')) return isSitePath(value) ? true : SAFE_URL_MESSAGE
  try {
    return new URL(value).protocol === 'https:' ? true : SAFE_URL_MESSAGE
  } catch {
    return SAFE_URL_MESSAGE
  }
}
