import React from 'react'

import { formatINR } from '@/lib/format'

/** "₹1,299 here", with "₹1,499 on Amazon" struck through under it. */
export function PriceTag({
  price,
  compare,
  marketplace = 'Amazon',
  className = '',
}: {
  price: number
  compare: number
  marketplace?: string
  className?: string
}) {
  return (
    <div data-testid="price-tag" className={className}>
      <span className="block text-2xl leading-tight font-extrabold md:text-[28px]">
        {formatINR(price)} <small className="text-sm font-semibold">here</small>
      </span>
      <s className="text-[13px] text-soft">
        {formatINR(compare)} on {marketplace}
      </s>
    </div>
  )
}
