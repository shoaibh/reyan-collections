import React from 'react'

/** Small quiet chip used for "Bestseller!" style labels. */
export function Sticker({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block w-fit rounded-full border border-line bg-white/90 px-2.5 py-1 text-[11px] leading-tight font-bold text-ink md:text-[13px] ${className}`}
    >
      {children}
    </span>
  )
}
