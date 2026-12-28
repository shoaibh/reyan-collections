import React from 'react'

export type Marketplace = { label: string; href: string }

export function WhyDirect({ marketplaces }: { marketplaces: Marketplace[] }) {
  const card = 'glass-lite rounded-card p-5 md:p-7'
  const chip = 'text-sm font-bold text-softer'
  const h3 = 'mt-2 mb-2 text-xl leading-tight font-extrabold tracking-[-0.02em] md:text-2xl'
  const p = 'text-[15px] leading-relaxed text-soft md:text-base'

  return (
    <section aria-labelledby="why-h" className="mx-auto max-w-[1280px] px-4 pt-14 md:px-12 md:pt-20">
      <h2
        id="why-h"
        className="mb-5 max-w-[760px] font-display text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em] md:mb-8 md:text-[44px]"
      >
        Why buy directly from us?
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
        <div className={card}>
          <b className={chip}>Lower price</b>
          <h3 className={h3}>No marketplace cut</h3>
          <p className={p}>
            We skip the platform fees and pass the savings on to you. Same product, smaller price.
          </p>
        </div>
        <div className={card}>
          <b className={chip}>Real people</b>
          <h3 className={h3}>Talk to us on WhatsApp</h3>
          <p className={p}>
            Questions before you buy, help after it arrives. A family business, not a call centre.
          </p>
        </div>
        <div className={card}>
          <b className={chip}>Trusted</b>
          <h3 className={h3}>Already loved on marketplaces</h3>
          {marketplaces.length > 0 ? (
            <>
              <p className={p}>The same products people already order from our stores on</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {marketplaces.map((m) => (
                  <a
                    key={m.label}
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-field bg-white px-4 text-sm font-semibold"
                  >
                    {m.label}
                  </a>
                ))}
              </div>
            </>
          ) : (
            <p className={p}>The same products people already know and order from the big marketplaces.</p>
          )}
        </div>
      </div>
    </section>
  )
}
