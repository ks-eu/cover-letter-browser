import React, { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { validate, details } from './Profiles'
import Fonts, { defaultFont } from './Fonts'
import { compose } from './letter'

export default function Preview({
  letter,
  application,
  update,
  fonts,
  setFonts,
}) {
  const family = letter.font || defaultFont
  const face = fonts.get(family)
  const missing = family !== defaultFont && !face
  const [pdf, show] = useState(null)
  const current = pdf?.letter === letter && pdf.face === face
  const [error, report] = useState('')
  const [pending, wait] = useState(false)
  useEffect(
    () => () => {
      if (pdf) URL.revokeObjectURL(pdf.url)
    },
    [pdf],
  )
  const task = useRef(null)
  useLayoutEffect(() => {
    report('')
    wait(false)
    return () => {
      task.current?.terminate()
      task.current = null
    }
  }, [letter, face])

  async function run(download) {
    const problem =
      validate(letter, application) || validate(letter.profile, details)
    if (problem) return report(problem)
    report('')
    wait(true)
    let worker
    const fail = () => {
      worker?.terminate()
      wait(false)
      report('Could not load PDF renderer.')
    }
    try {
      worker = new Worker(new URL('./pdf.worker.js', import.meta.url), {
        type: 'module',
      })
      task.current = worker
      worker.onerror = fail
      worker.onmessage = ({ data }) => {
        if (task.current !== worker) return
        worker.terminate()
        wait(false)
        if (data.error) return report(data.error)
        const url = URL.createObjectURL(
          new Blob([data.pdf], { type: 'application/pdf' }),
        )
        show({ letter, face, url, pages: data.pages })
        if (download && data.pages === 1) {
          const a = document.createElement('a')
          a.href = url
          a.download =
            (
              'Cover Letter - ' +
              letter.company.trim() +
              ' - ' +
              letter.role.trim()
            )
              .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
              .slice(0, 180) + '.pdf'
          a.click()
        }
      }
      let font
      if (face) {
        try {
          font = face instanceof File ? face : await face.blob()
        } catch {
          worker.terminate()
          if (task.current !== worker) return
          wait(false)
          return report(
            'Could not read the font. Reconnect it or choose another font.',
          )
        }
      }
      if (task.current === worker)
        worker.postMessage({ json: JSON.stringify(compose(letter)), font })
    } catch {
      fail()
    }
  }
  return (
    <section className="preview">
      <h2>PDF preview</h2>
      <Fonts
        family={family}
        fonts={fonts}
        setFonts={setFonts}
        choose={(font) => update({ ...letter, font })}
      />
      {missing && (
        <p role="status">
          Saved font unavailable. Reconnect it or choose Liberation Sans.
        </p>
      )}
      <label>
        Font size
        <select
          value={letter.size ?? '11'}
          onChange={(e) => update({ ...letter, size: e.target.value })}
        >
          {Array.from({ length: 21 }, (_, i) => 8 + i / 2).map((size) => (
            <option key={size} value={size}>
              {size} pt
            </option>
          ))}
        </select>
      </label>
      <button disabled={missing || pending} onClick={() => run(false)}>
        Preview
      </button>
      <button
        className="primary"
        disabled={missing || pending || (current && pdf.pages > 1)}
        onClick={() => run(true)}
      >
        Export PDF
      </button>
      {pending && <p role="status">Rendering PDF…</p>}
      {error && <p role="alert">{error}</p>}
      {pdf && !current && (
        <p role="status">Letter changed. Refresh the preview.</p>
      )}
      {current && pdf.pages > 1 && (
        <p role="alert">
          This letter spans {pdf.pages} pages. Shorten it to one page before
          exporting.
        </p>
      )}
      {!pdf && (
        <div className="empty">
          <h3>A4 · One page</h3>
          <p>Fill in your application details, then select Preview.</p>
        </div>
      )}
      {pdf && <iframe title="Cover letter preview" src={pdf.url} />}
    </section>
  )
}
