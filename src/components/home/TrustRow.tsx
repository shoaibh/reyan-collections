import React from 'react'

export function TrustRow({ returnWindowDays }: { returnWindowDays: number }) {
  const items = [
    {
      title: 'GST-registered business',
      note: 'Proper invoice with every order',
      icon: 'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6M9 12h6',
    },
    {
      title: 'Cash on delivery',
      note: 'Pay when it arrives',
      icon: 'M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    },
    {
      title: `Easy ${returnWindowDays}-day returns`,
      note: 'No-fuss replacements',
      icon: 'M4 5v5h5M4.6 10A8 8 0 1 1 4 14',
    },
    {
      title: 'Secure payments',
      note: 'UPI, cards, netbanking',
      icon: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
    },
  ]

  return (
    <ul className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-4 gap-y-6 px-4 md:grid-cols-4 md:px-12">
      {items.map((item) => (
        <li key={item.title} className="flex items-start gap-2.5 text-sm leading-tight font-bold md:text-base">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-6 flex-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={item.icon} />
          </svg>
          <div>
            <span>{item.title}</span>
            <small className="mt-1 block text-[13px] font-normal text-soft">{item.note}</small>
          </div>
        </li>
      ))}
    </ul>
  )
}
