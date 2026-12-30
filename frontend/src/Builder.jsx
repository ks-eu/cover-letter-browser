import Preview from './Preview'
import React, { useState } from 'react'

import { Fields, details, Delete } from './Profiles'

const overrides = Object.fromEntries(
  Object.entries(details).map(([key, label]) => [
    key,
    'Letter ' + label.toLowerCase(),
  ]),
)

export const application = {
  company: 'Company name',
  role: 'Role name',
  first: 'Paragraph 1',
  second: 'Paragraph 2',
  third: 'Paragraph 3',
}

export default function Builder({
  profiles,
  letters,
  setLetters,
  active,
  select,
}) {
  const [fonts, setFonts] = useState(new Map())
  const letter = letters.find((l) => l.id === active)
  const current = letter && profiles.find((p) => p.id === letter.profile.id)
  const custom =
    letter && JSON.stringify(current) !== JSON.stringify(letter.profile)
  function update(data) {
    setLetters(letters.map((l) => (l.id === active ? data : l)))
  }
  function create() {
    const id = crypto.randomUUID()
    setLetters([{ id, profile: profiles[0] }, ...letters])
    select(id)
  }
  return (
    <>
      <aside aria-label="Letter history">
        <h2>Letter history</h2>
        <button
          className="primary plus"
          disabled={!profiles.length}
          onClick={create}
        >
          New letter
        </button>
        {!profiles.length && <p>Save a profile to start a letter.</p>}
        {letters.map((l) => (
          <button
            key={l.id}
            aria-pressed={l.id === active}
            onClick={() => select(l.id)}
          >
            {[l.company, l.role].filter(Boolean).join(' — ') ||
              'Untitled letter'}
          </button>
        ))}
      </aside>
      {!letter && (
        <section className="empty">
          <h2>Start a letter</h2>
          <p>
            {profiles.length
              ? 'Choose New letter to begin.'
              : 'Create a profile in Profiles first.'}
          </p>
        </section>
      )}
      {letter && (
        <section key={active}>
          <h2>Application details</h2>
          <label>
            Profile
            <select
              value={custom ? '' : letter.profile.id}
              onChange={(e) =>
                update({
                  ...letter,
                  profile: profiles.find((p) => p.id === e.target.value),
                })
              }
            >
              {custom && (
                <option value="" disabled>
                  {letter.profile.label} (saved copy)
                </option>
              )}
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <Fields fields={application} data={letter} update={update} />
          <details>
            <summary>Personalise this letter</summary>
            <Fields
              fields={overrides}
              data={letter.profile}
              update={(profile) => update({ ...letter, profile })}
            />
          </details>
          <Delete
            label="letter"
            remove={() => {
              const remaining = letters.filter((l) => l.id !== active)
              setLetters(remaining)
              select(remaining[0]?.id || null)
            }}
          />
        </section>
      )}
      {letter && (
        <Preview
          key={'pdf-' + active}
          update={update}
          fonts={fonts}
          setFonts={setFonts}
          letter={letter}
          application={application}
        />
      )}
    </>
  )
}
