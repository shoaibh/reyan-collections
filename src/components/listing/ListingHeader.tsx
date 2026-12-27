import React from 'react'

export function ListingHeader({
  title,
  description,
  count,
}: {
  title: string
  description?: string | null
  count?: number
}) {
  return (
    <div className="mb-6 md:mb-8">
      <h1 className="font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.03em] break-words md:text-[42px]">{title}</h1>
      {description && <p className="mt-3 max-w-[640px] text-[15px] text-soft md:text-lg">{description}</p>}
      {count !== undefined && (
        <p className="mt-2 text-[13px] font-bold text-softer md:text-[15px]">
          {count} {count === 1 ? 'product' : 'products'}
        </p>
      )}
    </div>
  )
}
