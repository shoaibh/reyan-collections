import { readFileSync } from 'node:fs'

import { test, expect } from '@playwright/test'

import { adminLogin, adminToken } from './helpers/admin'

test('owner adds a product photo, fixing the name and alt text before anything uploads', async ({
  page,
  request,
}) => {
  await adminLogin(page)

  const uploads: string[] = []
  page.on('request', (sent) => {
    if (sent.method() === 'POST' && new URL(sent.url()).pathname === '/api/media') uploads.push(sent.url())
  })

  await page.goto('/admin/collections/media/create')
  await page.locator('input[type="file"]').setInputFiles({
    name: 'Mic and Speaker',
    mimeType: 'image/jpeg',
    buffer: readFileSync('tests/fixtures/sample.jpg'),
  })
  const fileName = page.locator('.file-field__filename')
  await expect(fileName).toHaveValue('Mic and Speaker')

  // A name without an ending, and no alt text: both are reported and nothing is sent
  const save = page.getByRole('button', { name: 'Save', exact: true })
  await save.click()
  await expect(page.getByText('The file name must end in .jpg, .jpeg, .png or .webp')).toBeVisible()
  await expect(page.getByText('This field is required.')).toBeVisible()

  // The name is fixed, the alt text is still missing
  await fileName.fill('e2e-mic-and-speaker.jpg')
  await save.click()
  await expect(page.getByText('This field is required.')).toBeVisible()
  expect(uploads).toEqual([])

  await page.locator('#field-alt').fill('Karaoke speaker with two mics')
  const created = page.waitForResponse(
    (response) => response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/media',
  )
  await save.click()
  const { doc } = (await (await created).json()) as { doc: { id: number } }

  try {
    await expect(page.getByText('Media successfully created.').first()).toBeVisible()
    await expect(page.locator('#field-alt')).toHaveValue('Karaoke speaker with two mics')
    expect(uploads).toHaveLength(1)
  } finally {
    await request.delete(`/api/media/${doc.id}`, {
      headers: { Authorization: `JWT ${await adminToken(request)}` },
    })
  }
})
