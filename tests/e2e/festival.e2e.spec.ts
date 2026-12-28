import { test, expect, type APIRequestContext } from '@playwright/test'

import { login } from '../helpers/login'

const NAME = 'Lantern Fest'
const DAY = 86_400_000
const day = (offset: number) => new Date(Date.now() + offset * DAY).toISOString()

async function adminHeaders(request: APIRequestContext) {
  const res = await request.post('/api/users/login', {
    data: { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD },
  })
  expect(res.ok()).toBeTruthy()
  return { Authorization: `JWT ${((await res.json()) as { token: string }).token}` }
}

test('owner previews a festival, turns it on, shoppers buy from it, and it ends by itself', async ({
  page,
  request,
  browser,
}) => {
  test.setTimeout(120_000)
  const headers = await adminHeaders(request)
  const gifts = (await (
    await request.get('/api/curated?where[title][contains]=Gifts&depth=0', { headers })
  ).json()) as { docs: { id: number }[] }

  const created = await request.post('/api/festivals', {
    headers,
    data: {
      name: NAME,
      word: 'GLOW',
      enabled: false,
      startDate: day(-1),
      endDate: day(1),
      palette: 'diwali',
      effect: 'sparks',
      announcement: 'Lantern Fest offers are live',
      featured: gifts.docs[0].id,
    },
  })
  expect(created.ok()).toBeTruthy()
  const id = ((await created.json()) as { doc: { id: number } }).doc.id
  const update = async (data: Record<string, unknown>) => {
    const res = await request.patch(`/api/festivals/${id}`, { headers, data })
    expect(res.ok()).toBeTruthy()
  }

  const shopper = await browser.newContext({ baseURL: 'http://localhost:3100' })
  const shop = await shopper.newPage()
  const stage = shop.getByTestId('hero-visual')

  try {
    // A shopper who finds the preview address is sent to the login page and still sees the everyday shop
    await shop.goto(`/festival-preview?id=${id}`)
    await expect(shop).toHaveURL(/\/admin\/login/)
    await shop.goto('/')
    await expect(shop.getByRole('heading', { name: "This week's favourites" })).toBeVisible()
    await expect(stage).not.toContainText('GLOW')

    // The owner sees the festival before it is switched on, then leaves the preview
    await login({
      page,
      user: { email: process.env.SEED_ADMIN_EMAIL!, password: process.env.SEED_ADMIN_PASSWORD! },
    })
    await page.goto(`/festival-preview?id=${id}`)
    await expect(page.getByText(`Previewing ${NAME}`)).toBeVisible()
    await expect(page.getByTestId('hero-visual')).toContainText('GLOW')
    await page.getByRole('link', { name: 'Exit preview' }).click()
    await expect(page.getByTestId('hero-visual')).toBeVisible()
    await expect(page.getByText(`Previewing ${NAME}`)).toHaveCount(0)
    await expect(page.getByTestId('hero-visual')).not.toContainText('GLOW')

    // Switched on: shoppers get the word, the announcement and the festival picks
    await update({ enabled: true })
    await expect(async () => {
      await shop.goto('/')
      await expect(stage).toContainText('GLOW', { timeout: 1000 })
    }).toPass()
    await expect(shop.getByText('Lantern Fest offers are live')).toBeVisible()
    await expect(shop.getByRole('heading', { name: `${NAME} picks` })).toBeVisible()

    // Buying straight from the first screen
    const drawer = shop.getByRole('dialog', { name: 'Cart' })
    await expect(async () => {
      await stage.getByRole('button', { name: 'Show Karaoke speaker with 2 wireless mics' }).click({ timeout: 1000 })
      await stage.getByRole('button', { name: 'Add to cart' }).click({ timeout: 1000 })
      await expect(drawer).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(drawer.getByText('Karaoke speaker with 2 wireless mics')).toBeVisible()

    // After the last day the everyday shop is back without anyone switching it off
    await update({ startDate: day(-5), endDate: day(-2) })
    await expect(async () => {
      await shop.goto('/')
      await expect(shop.getByRole('heading', { name: "This week's favourites" })).toBeVisible({ timeout: 1000 })
    }).toPass()
    await expect(stage).not.toContainText('GLOW')
  } finally {
    await request.delete(`/api/festivals/${id}`, { headers })
    await shopper.close()
  }
})
