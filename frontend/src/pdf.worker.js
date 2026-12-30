import init, { render_pdf } from './wasm/renderer.js'

self.onmessage = async ({ data }) => {
  try {
    await init()
    const bytes = data.font
      ? new Uint8Array(await data.font.arrayBuffer())
      : undefined
    const result = render_pdf(data.json, bytes)
    const { pdf, pages } = result
    result.free()
    self.postMessage({ pdf, pages }, [pdf.buffer])
  } catch (error) {
    self.postMessage({
      error: typeof error === 'string' ? error : 'Could not generate PDF.',
    })
  }
}
