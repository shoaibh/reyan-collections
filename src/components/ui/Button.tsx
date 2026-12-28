import Link from 'next/link'
import React from 'react'

const variants = {
  blue: 'bg-accent text-on-accent',
  white: 'border border-field bg-white text-ink',
} as const

export function Button({
  href,
  variant,
  children,
}: {
  href: string
  variant: keyof typeof variants
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center rounded-2xl px-6 py-3 text-center text-base font-bold transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${variants[variant]}`}
    >
      {children}
    </Link>
  )
}
