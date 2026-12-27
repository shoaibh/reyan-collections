import React from 'react'

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered']

export function OrderTimeline({ step }: { step: number }) {
  return (
    <ol className="grid grid-cols-4 gap-1" aria-label="Order progress">
      {STEPS.map((label, i) => {
        const done = i <= step
        return (
          <li
            key={label}
            aria-current={i === step ? 'step' : undefined}
            className="flex flex-col items-center gap-1.5 text-center"
          >
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-extrabold ${
                i === step
                  ? 'bg-accent text-on-accent ring-4 ring-accent/25'
                  : done
                    ? 'bg-mint text-ink'
                    : 'border border-dashed border-field bg-white text-softer'
              }`}
            >
              {done ? '✓' : i + 1}
            </span>
            <span className={`text-[13px] md:text-sm ${i === step ? 'font-extrabold' : done ? 'font-bold' : 'text-softer'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
