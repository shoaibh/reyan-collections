import React from 'react'

import { CartDrawer } from '@/components/cart/CartDrawer'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat'
import { LiteMode } from '@/components/theme/LiteMode'
import { ThemeRoot } from '@/components/theme/ThemeRoot'

// Every page under here reads the database; the build runs without one (data stays cached by cached() and tag revalidation)
export const dynamic = 'force-dynamic'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeRoot>
      <LiteMode />
      <AnnouncementBar />
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFloat />
      <CartDrawer />
    </ThemeRoot>
  )
}
