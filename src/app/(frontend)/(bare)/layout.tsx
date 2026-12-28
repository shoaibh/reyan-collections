import React from 'react'

import { LiteMode } from '@/components/theme/LiteMode'
import { ThemeRoot } from '@/components/theme/ThemeRoot'

// The build runs without a database, so nothing under here is prerendered
export const dynamic = 'force-dynamic'

export default function BareLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeRoot>
      <LiteMode />
      <main>{children}</main>
    </ThemeRoot>
  )
}
