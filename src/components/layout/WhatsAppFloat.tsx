import React from 'react'

import { getStoreSettings } from '@/lib/data/globals'
import { buildWhatsAppLink } from '@/lib/whatsapp'

export async function WhatsAppFloat() {
  const settings = await getStoreSettings()
  const number = settings.business?.whatsappNumber?.trim()
  if (!number) return null

  return (
    <a
      href={buildWhatsAppLink(number, 'Hi Reyan Collections, I have a question')}
      aria-label="Chat on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-lift md:right-8 md:bottom-8"
    >
      <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true">
        <path
          d="M17 4C9.8 4 4 9.6 4 16.5c0 2.5.8 4.8 2.1 6.8L4.5 30l7-1.8c1.7.8 3.5 1.2 5.5 1.2 7.2 0 13-5.6 13-12.5S24.2 4 17 4z"
          fill="#fff"
        />
        <path
          d="M12.5 12.5c.5 3.5 4 7.5 8.5 8.6l1.6-1.9-2.6-1.4-1 1.1c-1.6-.7-3.1-2.2-3.8-3.8l1.1-1-1.3-2.6z"
          fill="currentColor"
        />
      </svg>
    </a>
  )
}
