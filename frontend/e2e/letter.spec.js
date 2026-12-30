import { test, expect } from '@playwright/test'

async function create(page) {
  await page.goto('/')
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  const fill = (name, value) =>
    page.getByLabel(name, { exact: true }).fill(value)
  await fill('Profile name', 'Engineering')
  await fill('Full name', 'Alex Morgan')
  await fill('Background', 'I build tools.')
  await fill('Closing paragraph', 'Thank you.')
  await click('Save profile')
  await click('Cover Letter Builder')
  await click('New letter')
  await fill('Company name', 'Acme')
  await fill('Role name', 'Developer')
  for (const n of [1, 2, 3]) await fill('Paragraph ' + n, 'Story ' + n)
  return { click, fill }
}

test('preview a real PDF', async ({ page }) => {
  const { click } = await create(page)
  await expect(page.getByRole('button', { name: 'Preview' })).toBeVisible({
    timeout: 1000,
  })
  await click('Preview')
  await expect(page.locator('iframe')).toHaveAttribute('src', /^blob:/)
})

test('mobile workspace fits the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await create(page)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375)
  const preview = await page.locator('.preview').boundingBox()
  const editor = await page.locator('section').first().boundingBox()
  expect(preview.y).toBeGreaterThan(editor.y + editor.height)
})
