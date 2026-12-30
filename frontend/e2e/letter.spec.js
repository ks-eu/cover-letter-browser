import { test, expect } from '@playwright/test'

async function create(page) {
  await page.goto('/')
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).click()
  const fill = (name, value) =>
    page.getByRole('textbox', { name, exact: true }).fill(value)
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

import { execFileSync } from 'node:child_process'
test('restore, shorten and export a saved application', async ({ page }) => {
  const { click, fill } = await create(page)
  await page.reload()
  await fill('Paragraph 1', 'Much longer example. '.repeat(750))
  await click('Export PDF')
  await expect(page.getByRole('alert')).toContainText('Shorten')
  await expect(page.getByText('Export PDF')).toBeDisabled()
  await fill('Paragraph 1', 'A shorter story.')
  const download = page.waitForEvent('download')
  await click('Export PDF')
  const file = await download
  expect(file.suggestedFilename()).toBe('Cover Letter - Acme - Developer.pdf')
  const text = execFileSync('pdftotext', [await file.path(), '-']).toString()
  expect(text).toContain('A shorter story.')
  expect(text).toContain('Alex Morgan')
})

test('open a local font and export at a selected size', async ({ page }) => {
  const { click } = await create(page)
  await page
    .locator('input[type=file]')
    .setInputFiles('../renderer/fonts/LiberationSans-Regular.ttf')
  await page.getByLabel('Font size').selectOption('12.5')
  const download = page.waitForEvent('download')
  await click('Export PDF')
  const file = await download
  expect(execFileSync('pdffonts', [await file.path()]).toString()).toContain(
    'LiberationSans',
  )
})
