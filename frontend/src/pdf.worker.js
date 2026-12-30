import init, { render_pdf } from './wasm/renderer.js'

self.onmessage = async ({data}) => {
  try {
    await init()
    const pdf = render_pdf(data)
    self.postMessage({pdf}, [pdf.buffer])
  } catch (error) {
    self.postMessage({error: typeof error === 'string' ? error : 'Could not generate PDF.'})
  }
}
