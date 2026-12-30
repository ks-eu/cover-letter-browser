import React, { useState } from 'react'

import { Fields } from './Profiles'

export const application = {
  company: 'Company name', role: 'Role name',
  first: 'Paragraph 1', second: 'Paragraph 2', third: 'Paragraph 3'
}

export default function Builder({profiles}) {
  const [letters, setLetters] = useState([])
  const [active, select] = useState(null)
  const letter = letters.find(l => l.id === active)
  function update(data) {
    setLetters(letters.map(l => l.id === active ? data : l))
  }
  function create() {
    const id = crypto.randomUUID()
    setLetters([{id, profile: profiles[0]}, ...letters])
    select(id)
  }
  return <>
    <aside>
      <button className="primary" disabled={!profiles.length} onClick={create}>New letter</button>
      {!profiles.length && <p>Save a profile to start a letter.</p>}
      {letters.map(l => <button key={l.id}>{[l.company,l.role].filter(Boolean).join(' — ') || 'Untitled letter'}</button>)}
    </aside>
    {letter && <section key={active}>
      <label>Profile
        <select value={letter.profile.id} onChange={e =>
          update({...letter, profile: profiles.find(p => p.id === e.target.value)})}>
          {profiles.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
      <Fields fields={application} data={letter} update={update} />
    </section>}
  </>
}
