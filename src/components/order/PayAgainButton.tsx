'use client'

import React, { useState } from 'react'

import { launchPayment } from '@/components/checkout/launchPayment'
import type { CustomerPaymentLaunch } from '@/lib/commerce/customerOrder'

export function PayAgainButton({ payment }: { payment: CustomerPaymentLaunch }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pay = async () => {
    setBusy(true)
    setError(null)
    try {
      await launchPayment(payment)
    } catch {
      setError('Could not open the payment window. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="w-full min-h-12 rounded-2xl bg-accent px-6 py-3.5 text-center text-lg font-bold text-on-accent transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:hover:translate-y-0 disabled:active:scale-100"
      >
        Complete payment
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-[15px] font-bold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
