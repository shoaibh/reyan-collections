import Link from 'next/link'
import React from 'react'

export function BrandLockup({ className = '' }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2.5 rounded-lg text-[17px] leading-none font-extrabold tracking-[-0.02em] md:text-[22px] ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo-mark.png"
        alt=""
        className="size-10 flex-none rounded-full bg-white object-contain p-1.5 md:size-12"
        height={46}
        width={46}
      />
      <span>Reyan Collections</span>
    </Link>
  )
}
