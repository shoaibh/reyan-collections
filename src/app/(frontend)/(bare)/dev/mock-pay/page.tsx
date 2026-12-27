import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import React from 'react'

import { orderUrl } from '@/lib/commerce/paymentLaunch'
import { getClient } from '@/lib/data/getPayloadClient'
import { formatINR } from '@/lib/format'
import { getRazorpay } from '@/lib/integrations/razorpay'

import { failPayment, succeedPayment } from './actions'

export const metadata: Metadata = { title: 'Test payment', robots: { index: false, follow: false } }

const button = 'min-h-12 w-full rounded-2xl px-6 py-3.5 text-center text-lg font-bold transition-transform hover:-translate-y-0.5 active:scale-[0.98]'

/** Stands in for Razorpay Checkout while RAZORPAY_MODE is mock. Not reachable in live mode. */
export default async function MockPayPage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order: param } = await searchParams // reading it first keeps the page dynamic, never prerendered
  if (getRazorpay().mode === 'live') notFound()
  const razorpayOrderId = typeof param === 'string' ? param : ''
  if (!razorpayOrderId) notFound()

  const payload = await getClient()
  const order = (
    await payload.find({
      collection: 'orders',
      where: { 'razorpay.orderId': { equals: razorpayOrderId } },
      limit: 1,
      depth: 0,
    })
  ).docs[0]
  if (!order) notFound()
  if (order.status !== 'pending_payment') redirect(orderUrl(order.orderNumber, order.accessToken))

  return (
    <div className="mx-auto min-h-screen max-w-[480px] px-4 pt-[34px] pb-10">
      <div className="glass-lite rounded-card p-6">
        <h1 className="text-2xl font-display font-extrabold tracking-[-0.03em] break-words">Test payment</h1>
        <p className="mt-2 text-[15px]">This is a test payment page. No money moves.</p>
        <p className="mt-4 text-[17px] font-extrabold">Order {order.orderNumber}</p>
        <p className="text-[17px] font-extrabold">{formatINR(order.total ?? 0)}</p>
        <div className="mt-6 flex flex-col gap-3">
          <form action={succeedPayment}>
            <input type="hidden" name="razorpayOrderId" value={razorpayOrderId} />
            <button type="submit" className={`${button} bg-accent text-on-accent`}>
              Succeed
            </button>
          </form>
          <form action={failPayment}>
            <input type="hidden" name="razorpayOrderId" value={razorpayOrderId} />
            <button type="submit" className={`${button} border border-field bg-white text-danger`}>
              Fail
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
