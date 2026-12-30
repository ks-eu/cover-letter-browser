import React, { useState } from 'react'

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
      {letters.map(l => <button key={l.id}>Untitled letter</button>)}
    </aside>
    {letter && <section key={active}>
      <label>Profile
        <select value={letter.profile.id} onChange={e =>
          update({...letter, profile: profiles.find(p => p.id === e.target.value)})}>
          {profiles.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
    </section>}
  </>
}
