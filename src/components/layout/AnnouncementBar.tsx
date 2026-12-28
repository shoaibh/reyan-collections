import React from 'react'

import { getActiveFestival } from '@/lib/data/festivals'
import { getHomepage } from '@/lib/data/globals'

export async function AnnouncementBar() {
  const [homepage, active] = await Promise.all([getHomepage(), getActiveFestival()])
  const messages = [active?.festival.announcement, ...(homepage.announcement ?? []).map((a) => a.text)].filter(Boolean)
  if (messages.length === 0) return null

  return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-0.5 bg-accent px-4 py-2 text-xs font-medium text-on-accent md:gap-x-10 md:text-sm">
      {messages.map((text, i) => (
        // Three at most on phones, so the first screen keeps its room for the price card
        <span key={`${i}-${text}`} className={i > 2 ? 'max-md:hidden' : ''}>
          {text}
        </span>
      ))}
    </div>
  )
}
