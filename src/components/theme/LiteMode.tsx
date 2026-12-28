'use client'

import { useEffect } from 'react'

/** Marks slower phones so blur, drifting colour, slides and particles stay off. */
export function LiteMode() {
  useEffect(() => {
    const { deviceMemory } = navigator as Navigator & { deviceMemory?: number }
    if ((deviceMemory !== undefined && deviceMemory <= 2) || navigator.hardwareConcurrency <= 4) {
      document.documentElement.dataset.lite = ''
    }
  }, [])
  return null
}
