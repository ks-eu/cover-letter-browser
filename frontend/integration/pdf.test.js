import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import init, { render_pdf } from '../src/wasm/renderer.js'
import { compose } from '../src/letter.js'

test('render the application through WebAssembly and inspect the final PDF', async () => {
  await init({ module_or_path: readFileSync('src/wasm/renderer_bg.wasm') })
  const letter = {
    company: 'Acme',
    role: 'Developer',
    first: 'One.',
    second: 'Two.',
    third: 'Three.',
    profile: {
      background: 'I build tools.',
      closing: 'Thank you.',
      name: 'Alex Morgan',
      portfolio: 'https://example.org/résumé',
    },
  }
  const render = () => render_pdf(JSON.stringify(compose(letter)))
  assert.throws(
    () =>
      render_pdf(JSON.stringify(compose(letter)), new Uint8Array([1, 2, 3])),
    /font/i,
  )
  const result = render()
  const input = result.pdf
  assert.equal(result.pages, 1)
  result.free()
  assert.equal(Buffer.from(input).subarray(0, 4).toString(), '%PDF')
  assert.equal(
    compose(letter).links[0][1],
    'https://example.org/r%C3%A9sum%C3%A9',
  )
  letter.first = 'Many more words. '.repeat(900)
  const overflow = render()
  assert.ok(overflow.pages > 1)
  overflow.free()
})
