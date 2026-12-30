import React from 'react'
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
})
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const heading = (name) => screen.getByRole('heading', { name })

test('switch workspaces', () => {
  render(<App />)
  heading('Profiles')
  click('Cover Letter Builder')
  heading('Cover Letter Builder')
  click('Profiles')
  heading('Profiles')
})

const field = (name) => screen.getByLabelText(name)
const change = (name, value) =>
  fireEvent.change(field(name), { target: { value } })
function profile(label = 'Engineering') {
  change('Profile name', label)
  change('Full name', 'Alex Morgan')
  change('Background', 'I build tools.')
  change('Closing paragraph', 'Thank you.')
  click('Save profile')
}

test('create named profiles with optional web links', () => {
  render(<App />)
  change('GitHub', 'javascript:alert(1)')
  profile()
  expect(screen.getByRole('alert').textContent).toContain('HTTP')
  change('GitHub', 'https://github.com/example')
  click('Save profile')
  click('New profile')
  profile('Design')
  screen.getByRole('button', { name: 'Engineering' })
  screen.getByRole('button', { name: 'Design' })
})

test('edit and delete a profile', () => {
  render(<App />)
  profile()
  click('Engineering')
  expect(field('Full name').value).toBe('Alex Morgan')
  change('Profile name', 'Infrastructure')
  click('Save profile')
  expect(screen.queryByText('Engineering')).toBeNull()
  click('Infrastructure')
  click('Delete profile')
  click('Confirm deletion')
  expect(screen.queryByText('Infrastructure')).toBeNull()
})

function reload() {
  cleanup()
  render(<App />)
}
test('restore profiles after reload', () => {
  render(<App />)
  profile()
  reload()
  click('Engineering')
  expect(field('Background').value).toBe('I build tools.')
})

function builder() {
  render(<App />)
  profile()
  click('Cover Letter Builder')
  click('New letter')
}
test('choose a profile for a new letter', () => {
  builder()
  expect(field('Profile').selectedOptions[0].text).toBe('Engineering')
  screen.getByRole('button', { name: 'Untitled letter' })
})

function fillLetter() {
  change('Company name', 'Acme')
  change('Role name', 'Engineer')
  for (const n of [1, 2, 3]) change('Paragraph ' + n, 'Example ' + n)
}
test('type application details', () => {
  builder()
  fillLetter()
  expect(field('Paragraph 3').value).toBe('Example 3')
  screen.getByRole('button', { name: 'Acme — Engineer' })
})

test('profile snapshots are independent', () => {
  builder()
  change('Letter background', 'Local edit')
  click('Profiles')
  click('Engineering')
  expect(field('Background').value).toBe('I build tools.')
  click('Delete profile')
  click('Confirm deletion')
  click('Cover Letter Builder')
  expect(field('Letter background').value).toBe('Local edit')
  expect(field('Profile').selectedOptions[0].text).toContain('Engineering')
})

test('manage the letter history', () => {
  builder()
  fillLetter()
  click('New letter')
  expect(field('Company name').value).toBe('')
  click('Acme — Engineer')
  expect(field('Paragraph 2').value).toBe('Example 2')
  click('Delete letter')
  click('Confirm deletion')
  expect(screen.queryByText('Acme — Engineer')).toBeNull()
  expect(field('Company name').value).toBe('')
})

test('autosave letters', () => {
  builder()
  fillLetter()
  click('New letter')
  click('Acme — Engineer')
  reload()
  heading('Cover Letter Builder')
  expect(field('Company name').value).toBe('Acme')
  click('Untitled letter')
  expect(field('Company name').value).toBe('')
})

test('require complete content before preview', () => {
  builder()
  click('Preview')
  expect(screen.getByRole('alert').textContent).toMatch(/company/)
})

import { vi } from 'vitest'
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function renderer(pages) {
  vi.stubGlobal(
    'Worker',
    class {
      postMessage() {
        this.onmessage({ data: { pdf: new Uint8Array(), pages } })
      }
      terminate() {}
    },
  )
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:example')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
}

test('block overflow then export corrected letter', () => {
  builder()
  fillLetter()
  renderer(2)
  const download = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(() => {})
  click('Export PDF')
  expect(download).not.toHaveBeenCalled()
  expect(screen.getByRole('alert').textContent).toContain('2 pages')
  change('Role name', 'Design/Dev')
  renderer(1)
  click('Export PDF')
  expect(download.mock.contexts[0].download).toBe(
    'Cover Letter - Acme - Design-Dev.pdf',
  )
})

test.each(['{', '{"profiles":[{}]}'])('preserve corrupt drafts %s', (raw) => {
  localStorage.setItem('cover-letter-builder:v1', raw)
  render(<App />)
  expect(screen.getByRole('alert').textContent).toContain('save')
  profile()
  expect(localStorage.getItem('cover-letter-builder:v1')).toBe(raw)
})

test('warn about storage failure', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('quota')
  })
  render(<App />)
  expect(screen.getByRole('alert').textContent).toContain('save')
})

test('renderer startup failure is recoverable', () => {
  builder()
  fillLetter()
  vi.stubGlobal(
    'Worker',
    class {
      constructor() {
        throw Error()
      }
    },
  )
  click('Preview')
  expect(screen.getByRole('alert').textContent).toContain('renderer')
  expect(screen.getByText('Preview').disabled).toBe(false)
})

test('cancel export on edit', () => {
  builder()
  fillLetter()
  const terminate = vi.fn()
  vi.stubGlobal(
    'Worker',
    class {
      postMessage() {}
      terminate = terminate
    },
  )
  click('Export PDF')
  change('Company name', 'New')
  expect(terminate).toHaveBeenCalled()
  expect(screen.getByText('Preview').disabled).toBe(false)
})

test('name the work areas and mark optional fields', () => {
  render(<App />)
  screen.getByRole('form', { name: 'New profile' })
  screen.getByRole('complementary', { name: 'Saved profiles' })
  expect(field('Portfolio').placeholder).toContain('Optional')
  profile()
  click('Cover Letter Builder')
  screen.getByRole('complementary', { name: 'Letter history' })
})

import { readFileSync } from 'node:fs'
const css = readFileSync('src/App.css', 'utf8')

test('stack editor and preview on small screens', () => {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const mobile = Array.from(style.sheet.cssRules).find(
    (rule) =>
      rule.media?.mediaText.includes('max-width') &&
      rule.cssText.includes('.workspace') &&
      rule.cssText.includes('grid-template-columns: 1fr;'),
  )
  style.remove()
  expect(mobile).toBeDefined()
})

test('finish an incomplete profile copy after reloading the draft', () => {
  builder()
  fillLetter()
  change('Letter closing paragraph', '')
  reload()
  heading('Cover Letter Builder')
  click('Export PDF')
  expect(screen.getByRole('alert').textContent).toContain('closing paragraph')
  change('Letter closing paragraph', 'Thanks again.')
  renderer(1)
  click('Preview')
  expect(screen.getByTitle('Cover letter preview').src).toBe('blob:example')
})

test('remember the font size per letter and send it to the renderer', () => {
  builder()
  fillLetter()
  expect(field('Font size').value).toBe('11')
  change('Font size', '12.5')
  reload()
  expect(field('Font size').value).toBe('12.5')
  const postMessage = vi.fn()
  vi.stubGlobal(
    'Worker',
    class {
      postMessage = postMessage
      terminate() {}
    },
  )
  click('Preview')
  expect(JSON.parse(postMessage.mock.calls[0][0].json).size).toBe(12.5)
  click('New letter')
  expect(field('Font size').value).toBe('11')
})

test('use the regular system face and reconnect it after reload', async () => {
  const font = new Blob(['example'])
  const regular = vi.fn(async () => font)
  vi.stubGlobal('queryLocalFonts', async () => [
    { family: 'Example', style: 'Bold', blob: vi.fn() },
    { family: 'Example', style: 'Regular', blob: regular },
  ])
  builder()
  fillLetter()
  click('Use system fonts')
  await screen.findByRole('option', { name: 'Example' })
  change('PDF font', 'Example')
  const postMessage = vi.fn()
  vi.stubGlobal(
    'Worker',
    class {
      postMessage = postMessage
      terminate() {}
    },
  )
  click('Preview')
  await vi.waitFor(() => expect(postMessage).toHaveBeenCalled())
  expect(postMessage.mock.calls[0][0].font).toBe(font)
  reload()
  expect(field('PDF font').value).toBe('Example')
  screen.getByText(/Saved font unavailable/)
  expect(screen.getByText('Export PDF').disabled).toBe(true)
  change('PDF font', 'Liberation Sans')
  expect(screen.getByText('Export PDF').disabled).toBe(false)
})

test('fall back to opening a file when permission is denied', async () => {
  vi.stubGlobal('queryLocalFonts', async () => {
    throw Error()
  })
  builder()
  click('Use system fonts')
  await screen.findByText(/System fonts unavailable/)
  const file = new File(['example'], 'Demo.ttf')
  fireEvent.change(document.querySelector('input[type=file]'), {
    target: { files: [file] },
  })
  expect(field('PDF font').value).toContain('Demo.ttf')
})
