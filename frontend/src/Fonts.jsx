import React, { useRef, useState } from 'react'

export const defaultFont = 'Liberation Sans'

export default function Fonts({ family, fonts, setFonts, choose }) {
  const input = useRef(null)
  const [error, setError] = useState('')
  async function discover() {
    try {
      const faces = await window.queryLocalFonts()
      const next = new Map()
      for (const face of faces) {
        if (face.family === defaultFont) continue
        if (
          !next.has(face.family) ||
          /^(regular|normal|book|roman)$/i.test(face.style)
        )
          next.set(face.family, face)
      }
      setFonts((previous) => {
        for (const [label, file] of previous)
          if (file instanceof File) next.set(label, file)
        return next
      })
      setError(faces.length ? '' : 'No system fonts found.')
    } catch {
      setError(
        'System fonts unavailable. Open a font file or use Liberation Sans.',
      )
    }
  }
  function open(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    const label = 'File · ' + file.name
    setFonts(new Map(fonts).set(label, file))
    setError('')
    choose(label)
  }
  return (
    <>
      <label>
        PDF font
        <select value={family} onChange={(event) => choose(event.target.value)}>
          <option>{defaultFont}</option>
          {family !== defaultFont && !fonts.has(family) && (
            <option disabled>{family}</option>
          )}
          {[...fonts.keys()].sort().map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      {window.queryLocalFonts && (
        <button onClick={discover}>Use system fonts</button>
      )}
      <button onClick={() => input.current.click()}>Open font file</button>
      <input
        hidden
        style={{ display: 'none' }}
        ref={input}
        type="file"
        accept=".ttf,.otf"
        onChange={open}
      />
      {error && <p role="alert">{error}</p>}
    </>
  )
}
