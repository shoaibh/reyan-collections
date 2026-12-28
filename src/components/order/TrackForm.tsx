'use client'

import React, { useState } from 'react'

import { inputClass, labelClass } from '@/components/checkout/TextField'

export function TrackForm() {
  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ orderNumber, phone }),
      })
      const json = (await res.json()) as { url?: string; error?: string }
      if (res.ok && json.url) {
        window.location.assign(json.url)
        return
      }
      setError(json.error ?? 'Something went wrong. Please try again.')
    } catch {
      setError('Could not look up your order right now. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-4 glass-lite rounded-card p-4 md:p-5"
    >
      <div>
        <label htmlFor="orderNumber" className={labelClass}>
          Order number
        </label>
        <input
          id="orderNumber"
          name="orderNumber"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="RC1001"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="phone" className={labelClass}>
          Mobile number
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="min-h-12 rounded-2xl bg-accent px-6 py-3.5 text-center text-lg font-bold text-on-accent transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60 disabled:hover:translate-y-0 disabled:active:scale-100"
      >
        Find my order
      </button>
      <p role="alert" className="min-h-5 text-[15px] font-bold text-danger">
        {error}
      </p>
    </form>
  )
}
