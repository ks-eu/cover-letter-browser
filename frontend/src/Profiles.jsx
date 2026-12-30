import React, { useState } from 'react'

export const details = {
  name: 'Full name',
  background: 'Background',
  closing: 'Closing paragraph',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  portfolio: 'Portfolio',
}
const links = ['github', 'linkedin', 'portfolio']

export function validate(data, fields) {
  for (const [key, label] of Object.entries(fields)) {
    const value = data[key]?.trim()
    if (links.includes(key)) {
      if (
        value &&
        (!/^https?:\/\/[^/\s]+\S*$/i.test(value) || !URL.canParse(value))
      )
        return label + ' requires a full HTTP or HTTPS URL.'
    } else if (!value) return 'Enter ' + label.toLowerCase() + '.'
  }
}

export function Fields({ fields, data, update }) {
  return Object.entries(fields).map(([key, label]) => {
    const multiline = [
      'background',
      'closing',
      'first',
      'second',
      'third',
    ].includes(key)
    const Control = multiline ? 'textarea' : 'input'
    return (
      <label key={key}>
        {label}
        <Control
          rows={4}
          placeholder={links.includes(key) ? 'Optional · https://' : undefined}
          value={data[key] || ''}
          onChange={(e) => update({ ...data, [key]: e.target.value })}
        />
      </label>
    )
  })
}

const fields = { label: 'Profile name', ...details }

export function Delete({ label, remove }) {
  const [confirming, ask] = useState(false)
  if (!confirming)
    return (
      <button className="danger" type="button" onClick={() => ask(true)}>
        Delete {label}
      </button>
    )
  return (
    <>
      <button type="button" onClick={remove}>
        Confirm deletion
      </button>
      <button type="button" onClick={() => ask(false)}>
        Cancel
      </button>
    </>
  )
}

export default function Profiles({ profiles, setProfiles }) {
  const [draft, setDraft] = useState({})
  const [error, report] = useState('')
  function edit(value) {
    report('')
    setDraft(value)
  }
  function save(e) {
    e.preventDefault()
    const problem = validate(draft, fields)
    if (problem) return report(problem)
    setProfiles(
      draft.id
        ? profiles.map((p) => (p.id === draft.id ? draft : p))
        : [...profiles, { ...draft, id: crypto.randomUUID() }],
    )
    edit({})
  }
  return (
    <div className="columns">
      <aside aria-label="Saved profiles">
        <h2>Saved profiles</h2>
        <button className="primary plus" onClick={() => edit({})}>
          New profile
        </button>
        {profiles.map((p) => (
          <button
            aria-pressed={draft.id === p.id}
            key={p.id}
            onClick={() => edit(p)}
          >
            {p.label}
          </button>
        ))}
      </aside>
      <form onSubmit={save} aria-labelledby="profile-heading">
        <h2 id="profile-heading">
          {draft.id ? 'Edit profile' : 'New profile'}
        </h2>
        <p>
          Choose a name for this set of details, such as Engineering. Changes
          apply to future letters.
        </p>
        <Fields fields={fields} data={draft} update={edit} />
        {error && <p role="alert">{error}</p>}
        <button className="primary">Save profile</button>
        {draft.id && (
          <Delete
            label="profile"
            key={draft.id}
            remove={() => {
              setProfiles(profiles.filter((p) => p.id !== draft.id))
              edit({})
            }}
          />
        )}
      </form>
    </div>
  )
}
